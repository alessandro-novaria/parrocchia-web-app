import { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import '../style/EditorRichText.css'

interface Props {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: string
}

function EditorRichText({ value, onChange, placeholder = 'Scrivi qui...', minHeight = '140px' }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder }),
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
      editor.commands.setContent(value, false)
    }
  }, [value, editor])

  if (!editor) return null

  return (
    <div className="rich-editor">
      {/* ---- TOOLBAR ---- */}
      <div className="rich-editor-toolbar">
        <button
          type="button"
          title="Grassetto"
          className={editor.isActive('bold') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleBold().run()}
        ><b>B</b></button>

        <button
          type="button"
          title="Corsivo"
          className={editor.isActive('italic') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        ><i>I</i></button>

        <button
          type="button"
          title="Sottolineato"
          className={editor.isActive('underline') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        ><u>S</u></button>

        <span className="rich-editor-sep" />

        <button
          type="button"
          title="Titolo medio"
          className={editor.isActive('heading', { level: 2 }) ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >H2</button>

        <button
          type="button"
          title="Titolo piccolo"
          className={editor.isActive('heading', { level: 3 }) ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >H3</button>

        <span className="rich-editor-sep" />

        <button
          type="button"
          title="Lista puntata"
          className={editor.isActive('bulletList') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >• Lista</button>

        <button
          type="button"
          title="Lista numerata"
          className={editor.isActive('orderedList') ? 'active' : ''}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >1. Lista</button>
      </div>

      {/* ---- AREA DI TESTO ---- */}
      <EditorContent editor={editor} style={{ '--rich-min-height': minHeight } as React.CSSProperties} />
    </div>
  )
}

export default EditorRichText
