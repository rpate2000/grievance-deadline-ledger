# Dashboard design notes

This project-specific redesign uses the ClickHouse design direction from the [GetDesign catalog](https://getdesign.md/) as a reference. Vendor specification text is not redistributed here. Production styles are implemented in the dashboard CSS.

A four-state transition readout compares the same cases against the reference clock. The region-by-complaint matrix opens the relevant audit detail.

The original analysis and synthetic data remain the source of truth. No added animation framework or runtime dependency is needed for this release.
