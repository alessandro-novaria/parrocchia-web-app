import { useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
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
  { label: 'Courier New', value: '"Courier New", monospace' },
]

// Estensione Image con attributo align per supportare testo a fianco
const ImageAligned = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        renderHTML(attrs) {
          if (attrs.align === 'left')
            return { style: 'float:left; margin:0 1em 0.5em 0; max-width:45%;' }
          if (attrs.align === 'right')
            return { style: 'float:right; margin:0 0 0.5em 1em; max-width:45%;' }
          return { style: 'display:block; margin:0.5em auto; max-width:100%; clear:both;' }
        },
      },
    }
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

  // Sincronizza quando il valore arriva in modo asincrono (es. fetch iniziale)
  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value)
    }
  }, [value, editor])

  async function inserisciImmagine(file: File) {
    const fd = new FormData()
    fd.append('immagine', file)
    const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
    const data = await res.json()
    ;(editor?.chain().focus() as any).setImage({ src: data.path }).run()
  }

  if (!editor) return null

  const imgAttiva = editor.isActive('image')
  const coloreCorrente = (editor.getAttributes('textStyle') as { color?: string }).color ?? '#222222'
  const fontCorrente = (editor.getAttributes('textStyle') as { fontFamily?: string }).fontFamily ?? ''

  return (
    <div className="rich-editor">
      {/* ---- TOOLBAR ---- */}
      <div className="rich-editor-toolbar">

        {/* Formattazione base */}
        <button type="button" title="Grassetto"
          className={editor.isActive('bold') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleBold().run()}
        ><b>B</b></button>

        <button type="button" title="Corsivo"
          className={editor.isActive('italic') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        ><i>I</i></button>

        <button type="button" title="Sottolineato"
          className={editor.isActive('underline') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        ><u>S</u></button>

        <span className="rich-editor-sep" />

        {/* Titoli */}
        <button type="button" title="Titolo medio"
          className={editor.isActive('heading', { level: 2 }) ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >H2</button>

        <button type="button" title="Titolo piccolo"
          className={editor.isActive('heading', { level: 3 }) ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >H3</button>

        <span className="rich-editor-sep" />

        {/* Liste */}
        <button type="button" title="Lista puntata"
          className={editor.isActive('bulletList') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >• Lista</button>

        <button type="button" title="Lista numerata"
          className={editor.isActive('orderedList') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >1. Lista</button>

        <span className="rich-editor-sep" />

        {/* Selezione font */}
        <select
          className="rich-editor-select"
          title="Famiglia carattere"
          value={fontCorrente}
          onChange={e => {
            if (e.target.value)
              editor.chain().focus().setFontFamily(e.target.value).run()
            else
              editor.chain().focus().unsetFontFamily().run()
          }}
        >
          {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>

        {/* Colore testo */}
        <label className="rich-editor-color-label" title="Colore testo">
          <span
            className="rich-editor-color-icon"
            style={{ borderBottom: `3px solid ${coloreCorrente}` }}
          >A</span>
          <input
            type="color"
            className="rich-editor-color-input"
            value={coloreCorrente}
            onChange={e => editor.chain().focus().setColor(e.target.value).run()}
          />
        </label>

        <span className="rich-editor-sep" />

        {/* Inserimento immagine */}
        <button
          type="button"
          title="Inserisci immagine"
          onClick={() => fileRef.current?.click()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </button>

        {/* Allineamento immagine — visibili solo quando un'immagine è selezionata */}
        {imgAttiva && (
          <>
            <span className="rich-editor-sep" />
            <button type="button" title="Immagine a sinistra (testo a destra)"
              onClick={() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run()}
            >◀ Sx</button>
            <button type="button" title="Immagine centrata"
              onClick={() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run()}
            >■ Centro</button>
            <button type="button" title="Immagine a destra (testo a sinistra)"
              onClick={() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run()}
            >Dx ▶</button>
          </>
        )}

      </div>

      {/* Input file nascosto per le immagini */}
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

      {/* ---- AREA DI TESTO ---- */}
      <EditorContent editor={editor} style={{ '--rich-min-height': minHeight } as React.CSSProperties} />
    </div>
  )
}

export default EditorRichText
