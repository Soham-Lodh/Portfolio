import { renderToString } from "react-dom/server";
import App from "./App";
import type { Project } from "./api";
export { API_BASE_URL } from "./api";
export { starColor } from "./stars";
export { signaturePath } from "./signature";

export function render(projects?: Project[]) {
  return renderToString(<App initialProjects={projects} />);
}
