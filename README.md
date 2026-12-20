# Sunny Kumar | KramalayaX-S

Responsive portfolio for the sunnykr9012/Portfolioo repository. Open index.html in a browser or VS Code Live Server. No npm install, API keys or build step are required.

## Editing

- index.html contains the homepage, selected projects and interactive Build Lab.
- projects.html contains seven project cards. Keep project IDs and card summaries in sync with data.js, which contains project details and articles.
- about.html, Service.html, Blog.html and Contact.html retain the original GitHub page addresses. Match their capitalisation when linking.
- style.css defines the components. studio.css defines the blue visual theme, typography and responsive overrides.
- scene.js uses a Three.js orthographic camera and mesh transforms, with a custom Canvas 2D renderer for glass layers, circuit traces and lights. Drag horizontally or use the arrow keys. Home resets the view. Pause stops automatic motion. Reduced motion is respected.
- main.js covers site search (Ctrl+K), project filters, dialogs, mobile navigation, tabs, clipboard actions, contact draft and tilt effects.
- theme.js loads the saved theme before the page renders.

The contact form prepares a local email draft. A visitor can copy it, open Gmail or use an email client. There is no message database or automatic sending. Check the public contact details, job dates and project statuses before publishing.

## Daily Correspondence Dashboard

Open projects.html#correspondence-dashboard or select Try the dashboard on the homepage. Filter the sample records by department, mark requests answered, preview a reminder and reset. This portfolio demonstration runs entirely in the browser. No real Google Sheet, API credentials, private correspondence or mail service is connected. The demo is defined in mountCorrespondenceDemo in main.js.

## Dependencies

The assets folder contains the local Manrope Latin variable font and a bundled subset of Three.js 0.180.0. Licence files are included. The inline technology and GitHub icons are from Simple Icons 13.21.0. Brand marks belong to their owners. Original images are retained under images.

To recreate the Three.js bundle, export Scene, Group, Object3D, OrthographicCamera, Vector3, Matrix4, BoxGeometry and Mesh from three in an entry file. Use esbuild with --bundle --minify --format=iife --global-name=THREE --outfile=assets/three.min.js.

## Test before publishing

Open all pages on desktop and mobile, try both themes, rotate and pause the scene, filter projects, open and dismiss a project, and preview a contact draft. Use the repository root as the static site root.
