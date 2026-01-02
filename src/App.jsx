import { useState, useEffect } from "react";
import grapesjs from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import "./App.css";

function App() {
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    // Initialize GrapesJS editor
    const e = grapesjs.init({
      container: "#editor",
      height: "90vh",
      storageManager: false,
      blockManager: { appendTo: "#blocks" },
    });
    console.log("GrapesJS editor initialized:", e);
    // Inject custom card styles into the editor canvas
    const cardStyles = `
      .custom-card {
        width: 320px;
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        cursor: pointer;
        border: 1px solid rgba(0, 0, 0, 0.08);
        margin: 1.5rem;
        display: inline-block;
        vertical-align: top;
        flex-shrink: 0;
      }

      .custom-card img {
        width: 100%;
        height: 200px;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
      }

      .custom-card:hover img {
        transform: scale(1.08);
      }

      .custom-card h3 {
        font-size: 1.5rem;
        font-weight: 700;
        color: #2d3748;
        margin: 1.5rem 1.5rem 0.75rem;
        padding: 0;
        line-height: 1.3;
        letter-spacing: -0.5px;
      }

      .custom-card p {
        font-size: 0.95rem;
        color: #718096;
        margin: 0.75rem 1.5rem;
        padding: 0;
        line-height: 1.6;
      }

      .custom-card .btn {
        display: inline-block;
        margin: 1.25rem 1.5rem 1.5rem;
        padding: 0.875rem 1.75rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 0.95rem;
        transition: all 0.3s ease;
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        letter-spacing: 0.5px;
      }

      .custom-card .btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
      }

      .custom-card .btn:active {
        transform: translateY(0);
        box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
      }
    `;

    e.addStyle(cardStyles);

    // Register Custom Card Component [cite: 55]
    e.DomComponents.addType("custom-card", {
      model: {
        defaults: {
          tagName: "div",
          classes: ["custom-card"],
          image: "https://via.placeholder.com/300x150",
          title: "Card Title",
          description: "Card description goes here...",
          buttonText: "Click Me",
          buttonLink: "#",

          // HTML Structure: Image, Title, Description, Button [cite: 30-35]
          // Components are fully editable directly in canvas via double-click
          components: [
            {
              tagName: "img",
              attributes: { src: "https://via.placeholder.com/300x150" },
              selectable: false,
            },
            {
              type: "text",
              tagName: "h3",
              components: "Card Title",
              editable: true,
              selectable: true,
               textable: true,
            },
            {
              type: "text",
              tagName: "p",
              components: "Card description goes here...",
              editable: true,
              selectable: true,
               textable: true,
            },
            {
              tagName: "a",
              attributes: { href: "#", class: "btn" },
              components: "Click Me",
              editable: true,
              selectable: true,
               textable: true,
            },
          ],

          // Define customization traits
          traits: [
            { type: "text", label: "Image URL", name: "image", changeProp: 1 },
            { type: "text", label: "Title", name: "title", changeProp: 1 },
            {
              type: "text",
              label: "Description",
              name: "description",
              changeProp: 1,
            },
            {
              type: "text",
              label: "Button Text",
              name: "buttonText",
              changeProp: 1,
            },
            {
              type: "text",
              label: "Button Link",
              name: "buttonLink",
              changeProp: 1,
            },
          ],
        },

        init() {
          // Listeners to sync Sidebar Trait changes to the Canvas components
          this.on("change:image", () =>
            this.components()
              .at(0)
              .addAttributes({ src: this.get("image") })
          );
          this.on("change:title", () =>
            this.components().at(1).components(this.get("title"))
          );
          this.on("change:description", () =>
            this.components().at(2).components(this.get("description"))
          );
          this.on("change:buttonText", () =>
            this.components().at(3).components(this.get("buttonText"))
          );
          this.on("change:buttonLink", () =>
            this.components()
              .at(3)
              .addAttributes({ href: this.get("buttonLink") })
          );
        },
      },
    });

    // Register Block under "Custom Components" category
    // We check if the block already exists to prevent duplicate UI elements
    const bm = e.BlockManager;
    if (!bm.get("custom-card")) {
      bm.add("custom-card", {
        label: "Custom Card",
        category: "Custom Components",
        content: { type: "custom-card" },
      });
    }

    setEditor(e);

    // CLEANUP: Essential for React to prevent duplicate editors/blocks on hot-reload
    return () => {
      if (e) e.destroy();
    };
  }, []);

  // Export as HTML functionality
  const downloadHtml = () => {
    if (!editor) return;

    const html = editor.getHtml();
    const css = editor.getCss();

    const fullContent = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Exported Design</title>
    <style>
      ${css}
    </style>
  </head>
  <body>
    ${html}
  </body>
</html>
  `.trim();

    const element = document.createElement("a");
    const file = new Blob([fullContent], { type: "text/html" });

    element.href = URL.createObjectURL(file);
    element.download = "design.html";

    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    URL.revokeObjectURL(element.href);
  };

  return (
    <div className="app-shell">
      <div className="top-nav">
        <div className="logo">xTago Builder</div>
        <button className="export-btn" onClick={downloadHtml}>
          Export as HTML
        </button>
      </div>
      <div className="main-editor">
        <div id="blocks"></div>
        <div id="editor"></div>
      </div>
    </div>
  );
}

export default App;
