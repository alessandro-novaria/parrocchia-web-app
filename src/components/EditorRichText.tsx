import { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { Extension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import FontFamily from '@tiptap/extension-font-family'
import { Color } from '@tiptap/extension-color'
import Image from '@tiptap/extension-image'
import '../style/EditorRichText.css'

// URL base per le chiamate api
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

//* ----------------------------------------------------------------------------------------------------
//* Costanti elementi toolbar
// Font selezionabili 
const FONTS = [
  { label: 'Default', value: '' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Courier', value: '"Courier New", monospace' },
]

// Size del testo 
const SIZES = ['', '10', '12', '14', '16', '18', '20', '24', '28', '32', '36', '48']

// Palette colori per il testo
const COLOR_PALETTE: string[][] = [
  ['#000000', '#404040', '#595959', '#7f7f7f', '#a5a5a5', '#bfbfbf', '#d9d9d9', '#ebebeb', '#f5f5f5', '#ffffff'],
  ['#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'],
  ['#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#cfe2f3', '#ead1dc', '#d9d2e9', '#c9daf8', '#e6b8a2'],
  ['#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#9fc5e8', '#d5a6bd', '#b4a7d6', '#a4c2f4', '#dd7e6b'],
  ['#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6fa8dc', '#c27ba0', '#8e7cc3', '#6c9eec', '#c9513c'],
  ['#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#a64d79', '#674ea7', '#1155cc', '#a61c00'],
  ['#990000', '#b45f06', '#7f6000', '#274e13', '#0c343d', '#1c4587', '#4c1130', '#20124d', '#1b4f72', '#660000'],
]

//* ----------------------------------------------------------------------------------------------------
//* Estensione per font size
const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() { return { types: ['textStyle'] } },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        fontSize: {
          default: null,
          parseHTML: el => el.style.fontSize?.replace('px', '') || null,
          renderHTML: attrs => attrs.fontSize ? { style: `font-size:${attrs.fontSize}px` } : {},
        },
      },
    }]
  },
  addCommands() {
    return {
      setFontSize: (size: string) => ({ chain }: any) =>
        chain().setMark('textStyle', { fontSize: size }).run(),
      unsetFontSize: () => ({ chain }: any) =>
        chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    } as any
  },
})

//* ----------------------------------------------------------------------------------------------------
//* NodeView per immagine con allineamento e dimensione personalizzabile
function ImageNodeView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  // Ref, allineamento e larghezza dell'immagine
  const innerRef = useRef<HTMLDivElement>(null)
  const align = (node.attrs.align as string) || 'center'
  const width = node.attrs.width as string | null

  // Funzione per ridimensionare l'immagine
  function startResize(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startWidth = innerRef.current?.offsetWidth ?? 200

    // Funzione per aggiornare la larghezza durante il drag
    function onMove(ev: MouseEvent) {
      updateAttributes({ width: Math.max(80, startWidth + ev.clientX - startX) + 'px' })
    }

    // Funzione per terminare il ridimensionamento al rilascio del mouse
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }

    // Aggiungo i listener per mousemove e mouseup
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  // Wrapper del testo in base all'allineamento dell'immagine (left, right, center)
  let wrapStyle: React.CSSProperties
  if (align === 'left') wrapStyle = { float: 'left', margin: '0 1em 0.5em 0', display: 'inline-block' }
  else if (align === 'right') wrapStyle = { float: 'right', margin: '0 0 0.5em 1em', display: 'inline-block' }
  else wrapStyle = { display: 'block', margin: '0.5em auto', clear: 'both' }

  // Render del NodeView con immagine, pulsante di cancellazione e di ridimensionamento
  return (
    <NodeViewWrapper style={{ ...wrapStyle, width: width ?? 'auto', maxWidth: '100%', position: 'relative' }} contentEditable={false}>
      <div ref={innerRef} className={`img-node-wrap${selected ? ' selected' : ''}`}>
        <img src={node.attrs.src as string} alt={(node.attrs.alt as string) || ''} draggable={false}
          style={{ display: 'block', width: '100%', height: 'auto' }} />
        {selected && (
          <>
            <button className="img-node-delete" onMouseDown={e => { e.preventDefault(); deleteNode() }}>×</button>
            <div className="img-node-resize" onMouseDown={startResize} />
          </>
        )}
      </div>
    </NodeViewWrapper>
  )
}

//* ----------------------------------------------------------------------------------------------------
// * Estensione per immagine con allineamento e dimensione personalizzabile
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

//* =====================================================================================================
//* Componente principale

//Props
interface Props {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: string
}

//* ----------------------------------------------------------------------------------------------------
// * Componente EditorRichText con toolbar per modifiche al testo
function EditorRichText({ value, onChange, placeholder = 'Scrivi qui...', minHeight = '140px' }: Props) {
  // Ref per input file, pulsante colori e dropdown colori
  const fileRef = useRef<HTMLInputElement>(null)
  const colorBtnRef = useRef<HTMLButtonElement>(null)
  const colorDropRef = useRef<HTMLDivElement>(null)
  const colorCustomRef = useRef<HTMLInputElement>(null)

  // State per apertura palette e aggiornamento editor
  const [paletteAperta, setPaletteAperta] = useState(false)
  const [, setTick] = useState(0)

  // Inizializzo l'editor con le funzionalità della toolbar (grassetto, colori, font, immagini, ecc.)
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder }),
      TextStyle,
      FontFamily,
      Color,
      FontSize,
      ImageAligned.configure({ inline: false, allowBase64: false }),
    ],
    content: value,
    onUpdate({ editor }) { onChange(editor.getHTML()) },
    onTransaction() { setTick(t => t + 1) },
  })

  // Sincronizza valore esterno (es. fetch iniziale)
  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (editor.getHTML() !== value) editor.commands.setContent(value)
  }, [value, editor])

  // Chiude la palette cliccando fuori
  useEffect(() => {
    if (!paletteAperta) return
    function handler(e: MouseEvent) {
      if (
        colorDropRef.current?.contains(e.target as Node) ||
        colorBtnRef.current?.contains(e.target as Node)
      ) return
      setPaletteAperta(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [paletteAperta])

  // Funzione per post dell'immagine con chiamata upload su api e inserimento del NodeView
  async function inserisciImmagine(file: File) {
    const fd = new FormData()
    fd.append('immagine', file)
    const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
    const data = await res.json()
      ; (editor?.chain().focus() as any).setImage({ src: data.path, align: 'center' }).run()
  }

  // Se l'editor non è pronto, non renderizzo nulla
  if (!editor) return null

  // Costanti per stato dei pulsanti della toolbar (font attivo, colore selezionato ...)
  const imgAttiva = editor.isActive('image')
  const coloreCorrente = (editor.getAttributes('textStyle') as { color?: string }).color ?? '#222222'
  const fontCorrente = (editor.getAttributes('textStyle') as { fontFamily?: string }).fontFamily ?? ''
  const sizeCorrente = (editor.getAttributes('textStyle') as { fontSize?: string }).fontSize ?? ''

  // Helper: esegue un comando tenendo il focus sull'editor (evita il bug toggle B/I/S)
  function cmd(fn: () => void) {
    return (e: React.MouseEvent) => { e.preventDefault(); fn() }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render del componente con toolbar e area di testo, più modal per inserimento immagine e palette colori
  return (
    <div className="rich-editor">
      <div className="rich-editor-toolbar">

        {/* Grassetto, corsivo, sottolineato: B / I / S */}
        <div className="re-group">
          <button type="button" title="Grassetto (Ctrl+B)"
            className={`re-btn${editor.isActive('bold') ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleBold().run())}
          ><b>B</b></button>
          <button type="button" title="Corsivo (Ctrl+I)"
            className={`re-btn${editor.isActive('italic') ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleItalic().run())}
          ><em>I</em></button>
          <button type="button" title="Sottolineato (Ctrl+U)"
            className={`re-btn${editor.isActive('underline') ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleUnderline().run())}
          ><span style={{ textDecoration: 'underline' }}>S</span></button>
        </div>

        <span className="re-sep" />

        {/* Titolo e sottotitolo: H2 / H3 */}
        <div className="re-group">
          <button type="button" title="Titolo grande"
            className={`re-btn${editor.isActive('heading', { level: 2 }) ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleHeading({ level: 2 }).run())}
          >H2</button>
          <button type="button" title="Titolo piccolo"
            className={`re-btn${editor.isActive('heading', { level: 3 }) ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleHeading({ level: 3 }).run())}
          >H3</button>
        </div>

        <span className="re-sep" />

        {/* Lista puntata e numerata */}
        <div className="re-group">
          <button type="button" title="Lista puntata"
            className={`re-btn${editor.isActive('bulletList') ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleBulletList().run())}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="2" cy="3.5" r="1.4" />
              <rect x="5" y="2.5" width="9" height="2" rx="1" />
              <circle cx="2" cy="8" r="1.4" />
              <rect x="5" y="7" width="9" height="2" rx="1" />
              <circle cx="2" cy="12.5" r="1.4" />
              <rect x="5" y="11.5" width="9" height="2" rx="1" />
            </svg>
          </button>
          <button type="button" title="Lista numerata"
            className={`re-btn${editor.isActive('orderedList') ? ' active' : ''}`}
            onMouseDown={cmd(() => editor.chain().focus().toggleOrderedList().run())}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <text x="0" y="5" fontSize="5.5" fontFamily="sans-serif">1.</text>
              <rect x="6" y="2.5" width="8" height="2" rx="1" />
              <text x="0" y="9.5" fontSize="5.5" fontFamily="sans-serif">2.</text>
              <rect x="6" y="7" width="8" height="2" rx="1" />
              <text x="0" y="14" fontSize="5.5" fontFamily="sans-serif">3.</text>
              <rect x="6" y="11.5" width="8" height="2" rx="1" />
            </svg>
          </button>
        </div>

        <span className="re-sep" />

        {/* Font e dimensione */}
        <div className="re-group">
          <select className="re-select re-font-select" title="Font" value={fontCorrente}
            onChange={e => {
              if (e.target.value) editor.chain().focus().setFontFamily(e.target.value).run()
              else editor.chain().focus().unsetFontFamily().run()
            }}
          >
            {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>

          <select className="re-select re-size-select" title="Dimensione carattere" value={sizeCorrente}
            onChange={e => {
              if (e.target.value) (editor.chain().focus() as any).setFontSize(e.target.value).run()
              else (editor.chain().focus() as any).unsetFontSize().run()
            }}
          >
            <option value="">px</option>
            {SIZES.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <span className="re-sep" />

        {/* Colore testo */}
        <div className="re-group re-color-picker-wrap">
          <button
            ref={colorBtnRef}
            type="button"
            title="Colore testo"
            className="re-btn re-color-btn"
            onMouseDown={e => { e.preventDefault(); setPaletteAperta(p => !p) }}
          >
            <span className="re-color-letter">A</span>
            <span className="re-color-swatch" style={{ background: coloreCorrente }} />
          </button>

          {paletteAperta && (
            <div ref={colorDropRef} className="re-color-drop">
              <div className="re-color-grid">
                {COLOR_PALETTE.map((row, ri) => (
                  <div key={ri} className="re-color-row">
                    {row.map(col => (
                      <button
                        key={col}
                        type="button"
                        className="re-color-cell"
                        style={{ background: col }}
                        title={col}
                        onMouseDown={e => {
                          e.preventDefault()
                          editor.chain().focus().setColor(col).run()
                          setPaletteAperta(false)
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="re-color-custom">
                <button
                  type="button"
                  className="re-color-custom-btn"
                  onMouseDown={e => { e.preventDefault(); colorCustomRef.current?.click() }}
                >
                  🎨 Colore personalizzato…
                </button>
                <input
                  ref={colorCustomRef}
                  type="color"
                  defaultValue={coloreCorrente}
                  style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    opacity: 0,
                    width: '1px',
                    height: '1px',
                    pointerEvents: 'none',
                    border: 'none',
                    padding: 0,
                  }}
                  onInput={e => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()}
                  onChange={e => editor.chain().focus().setColor(e.target.value).run()}
                />
              </div>
            </div>
          )}
        </div>

        <span className="re-sep" />

        {/* Immagine con allineamento */}
        <div className="re-group">
          <button type="button" title="Inserisci immagine" className="re-btn"
            onMouseDown={e => { e.preventDefault(); fileRef.current?.click() }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </button>

          {imgAttiva && (
            <>
              <button type="button" title="Testo a destra" className="re-btn"
                onMouseDown={cmd(() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run())}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="0" y="0" width="6" height="7" rx="1" opacity="0.8" />
                  <rect x="8" y="0.5" width="7" height="1.8" rx="0.7" />
                  <rect x="8" y="4" width="7" height="1.8" rx="0.7" />
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7" />
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7" />
                </svg>
              </button>
              <button type="button" title="Centrata" className="re-btn"
                onMouseDown={cmd(() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run())}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="3" y="0" width="10" height="7" rx="1" opacity="0.8" />
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7" />
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7" />
                </svg>
              </button>
              <button type="button" title="Testo a sinistra" className="re-btn"
                onMouseDown={cmd(() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run())}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="10" y="0" width="6" height="7" rx="1" opacity="0.8" />
                  <rect x="0" y="0.5" width="7" height="1.8" rx="0.7" />
                  <rect x="0" y="4" width="7" height="1.8" rx="0.7" />
                  <rect x="0" y="9" width="15" height="1.8" rx="0.7" />
                  <rect x="0" y="12.5" width="15" height="1.8" rx="0.7" />
                </svg>
              </button>
            </>
          )}
        </div>

      </div>

      {/* Input file per l'inserimento dell'immagine */}
      <input type="file" ref={fileRef} accept="image/*" style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) inserisciImmagine(f); e.target.value = '' }}
      />

      {/* Area di testo dell'editor con minHeight personalizzabile */}
      <EditorContent editor={editor} style={{ '--rich-min-height': minHeight } as React.CSSProperties} />
    </div>
  )
}

export default EditorRichText
