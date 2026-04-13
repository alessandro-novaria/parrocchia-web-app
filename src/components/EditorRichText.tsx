import { useEffect, useRef } from 'react'
import { useEditor, EditorContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import FontFamily from '@tiptap/extension-font-family'
import { Color } from '@tiptap/extension-color'
import Image from '@tiptap/extension-image'
import '../style/EditorRichText.css'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

const FONTS = [
  { label: 'Default', value: '' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Courier', value: '"Courier New", monospace' },
]

// ---- NodeView custom per le immagini ----
function ImageNodeView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const innerRef = useRef<HTMLDivElement>(null)

  const align = (node.attrs.align as string) || 'center'
  const width = (node.attrs.width as string | null)

  function startResize(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startWidth = innerRef.current?.offsetWidth ?? 200
    function onMove(ev: MouseEvent) {
      const newWidth = Math.max(80, startWidth + ev.clientX - startX)
      updateAttributes({ width: newWidth + 'px' })
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  let wrapStyle: React.CSSProperties
  if (align === 'left') wrapStyle = { float: 'left', margin: '0 1em 0.5em 0', display: 'inline-block' }
  else if (align === 'right') wrapStyle = { float: 'right', margin: '0 0 0.5em 1em', display: 'inline-block' }
  else wrapStyle = { display: 'block', margin: '0.5em auto', clear: 'both' }

  return (
    <NodeViewWrapper style={{ ...wrapStyle, width: width ?? 'auto', maxWidth: '100%', position: 'relative' }} contentEditable={false}>
      <div ref={innerRef} className={`img-node-wrap${selected ? ' selected' : ''}`}>
        <img
          src={node.attrs.src as string}
          alt={(node.attrs.alt as string) || ''}
          draggable={false}
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
        {selected && (
          <>
            <button
              className="img-node-delete"
              onMouseDown={e => { e.preventDefault(); deleteNode() }}
            >×</button>
            <div className="img-node-resize" onMouseDown={startResize} />
          </>
        )}
      </div>
    </NodeViewWrapper>
  )
}

// ---- Estensione Image con align, width e NodeView ----
const ImageAligned = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        parseHTML(element) {
          const s = element.getAttribute('style') || ''
          if (s.includes('float:left') || s.includes('float: left')) return 'left'
          if (s.includes('float:right') || s.includes('float: right')) return 'right'
          return 'center'
        },
        renderHTML(attrs) {
          if (attrs.align === 'left') return { style: 'float:left;margin:0 1em 0.5em 0;' }
          if (attrs.align === 'right') return { style: 'float:right;margin:0 0 0.5em 1em;' }
          return { style: 'display:block;margin:0.5em auto;clear:both;' }
        },
      },
      width: {
        default: null,
        parseHTML: el => el.style?.width || null,
        renderHTML: attrs => attrs.width ? { style: `width:${attrs.width};max-width:100%;` } : {},
      },
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView)
  },
})

interface Props {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: string
}

function EditorRichText({ value, onChange, placeholder = 'Scrivi qui...', minHeight = '140px' }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const colorRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder }),
      TextStyle,
      FontFamily,
      Color,
      ImageAligned.configure({ inline: false, allowBase64: false }),
    ],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML())
    },
  })

  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (editor.getHTML() !== value) editor.commands.setContent(value)
  }, [value, editor])

  async function inserisciImmagine(file: File) {
    const fd = new FormData()
    fd.append('immagine', file)
    const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
    const data = await res.json()
    ;(editor?.chain().focus() as any).setImage({ src: data.path, align: 'center' }).run()
  }

  if (!editor) return null

  const imgAttiva = editor.isActive('image')
  const coloreCorrente = (editor.getAttributes('textStyle') as { color?: string }).color ?? '#222222'
  const fontCorrente = (editor.getAttributes('textStyle') as { fontFamily?: string }).fontFamily ?? ''

  return (
    <div className="rich-editor">
      <div className="rich-editor-toolbar">

        {/* Gruppo: formattazione base */}
        <div className="re-group">
          <button type="button" title="Grassetto (Ctrl+B)"
            className={`re-btn${editor.isActive('bold') ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleBold().run()}
          ><b>B</b></button>
          <button type="button" title="Corsivo (Ctrl+I)"
            className={`re-btn${editor.isActive('italic') ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          ><em>I</em></button>
          <button type="button" title="Sottolineato (Ctrl+U)"
            className={`re-btn${editor.isActive('underline') ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          ><span style={{ textDecoration: 'underline' }}>S</span></button>
        </div>

        <span className="re-sep" />

        {/* Gruppo: titoli */}
        <div className="re-group">
          <button type="button" title="Titolo grande"
            className={`re-btn${editor.isActive('heading', { level: 2 }) ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >H2</button>
          <button type="button" title="Titolo piccolo"
            className={`re-btn${editor.isActive('heading', { level: 3 }) ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >H3</button>
        </div>

        <span className="re-sep" />

        {/* Gruppo: liste */}
        <div className="re-group">
          <button type="button" title="Lista puntata"
            className={`re-btn${editor.isActive('bulletList') ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="2" cy="3.5" r="1.4"/>
              <rect x="5" y="2.5" width="10" height="2" rx="1"/>
              <circle cx="2" cy="8" r="1.4"/>
              <rect x="5" y="7" width="10" height="2" rx="1"/>
              <circle cx="2" cy="12.5" r="1.4"/>
              <rect x="5" y="11.5" width="10" height="2" rx="1"/>
            </svg>
          </button>
          <button type="button" title="Lista numerata"
            className={`re-btn${editor.isActive('orderedList') ? ' active' : ''}`}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
              <text x="0" y="5" fontSize="5.5" fontFamily="sans-serif">1.</text>
              <rect x="6" y="2.5" width="9" height="2" rx="1"/>
              <text x="0" y="9.5" fontSize="5.5" fontFamily="sans-serif">2.</text>
              <rect x="6" y="7" width="9" height="2" rx="1"/>
              <text x="0" y="14" fontSize="5.5" fontFamily="sans-serif">3.</text>
              <rect x="6" y="11.5" width="9" height="2" rx="1"/>
            </svg>
          </button>
        </div>

        <span className="re-sep" />

        {/* Gruppo: font */}
        <div className="re-group">
          <select
            className="re-select"
            title="Font"
            value={fontCorrente}
            onChange={e => {
              if (e.target.value) editor.chain().focus().setFontFamily(e.target.value).run()
              else editor.chain().focus().unsetFontFamily().run()
            }}
          >
            {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>

        <span className="re-sep" />

        {/* Gruppo: colore */}
        <div className="re-group">
          <button
            type="button"
            title="Colore testo"
            className="re-btn re-color-btn"
            onClick={() => colorRef.current?.click()}
          >
            <span className="re-color-letter">A</span>
            <span className="re-color-swatch" style={{ background: coloreCorrente }} />
          </button>
          <input
            ref={colorRef}
            type="color"
            value={coloreCorrente}
            style={{ display: 'none' }}
            onChange={e => editor.chain().focus().setColor(e.target.value).run()}
          />
        </div>

        <span className="re-sep" />

        {/* Gruppo: immagine */}
        <div className="re-group">
          <button type="button" title="Inserisci immagine" className="re-btn"
            onClick={() => fileRef.current?.click()}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </button>

          {/* Allineamento — visibile solo quando un'immagine è selezionata */}
          {imgAttiva && (
            <>
              <button type="button" title="Testo a destra dell'immagine" className="re-btn"
                onClick={() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run()}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="0" y="0" width="6" height="7" rx="1" opacity="0.7"/>
                  <rect x="8" y="0.5" width="7" height="1.8" rx="0.7"/>
                  <rect x="8" y="4" width="7" height="1.8" rx="0.7"/>
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7"/>
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7"/>
                </svg>
              </button>
              <button type="button" title="Immagine centrata" className="re-btn"
                onClick={() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run()}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="3" y="0" width="10" height="7" rx="1" opacity="0.7"/>
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7"/>
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7"/>
                </svg>
              </button>
              <button type="button" title="Testo a sinistra dell'immagine" className="re-btn"
                onClick={() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run()}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="10" y="0" width="6" height="7" rx="1" opacity="0.7"/>
                  <rect x="0" y="0.5" width="7" height="1.8" rx="0.7"/>
                  <rect x="0" y="4" width="7" height="1.8" rx="0.7"/>
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7"/>
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7"/>
                </svg>
              </button>
            </>
          )}
        </div>

      </div>

      <input
        type="file"
        ref={fileRef}
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => {
          const f = e.target.files?.[0]
          if (f) inserisciImmagine(f)
          e.target.value = ''
        }}
      />

      <EditorContent editor={editor} style={{ '--rich-min-height': minHeight } as React.CSSProperties} />
    </div>
  )
}

export default EditorRichText
