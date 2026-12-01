import { StrictMode, useEffect } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"
import "./wow.css"
import { initWow } from "./wow"

function Root() {
  useEffect(() => {
    // The wow layer only adds elements/styles on top of the template;
    // it never touches the loader, hero ink, WebGL or blob animations.
    const t = window.setTimeout(initWow, 120)
    return () => window.clearTimeout(t)
  }, [])
  return <App />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
