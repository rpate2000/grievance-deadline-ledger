# Dashboard design notes

Design direction: **ClickHouse**, using the verified [GetDesign catalog](https://getdesign.md/) reference and project-specific adaptations. Vendor specification text is not redistributed in this repository.

An adjudication register separates decision lanes, policy and cohort evidence. An actual Bklit Sankey shows cases moving between the same-scope reference and selected policy; the exact count list remains available without the chart.

Research assumptions, source model and synthetic inputs are unchanged.

The bundled chart entry is `policy-ribbon.js`; the authored mount is `grievance-flow.tsx`. It imports the [Bklit Sankey chart](https://bklit.com/docs/components/sankey-chart) from the official shadcn registry and uses React 19.1.1, Motion 12.23.24 and d3-sankey 0.12.3. Install the documented `@bklit/sankey-chart` registry entry and bundle the mount with esbuild and JSX automatic runtime; point `@/` to that project's source directory. See the adjacent Bklit and linked dependency notices.
