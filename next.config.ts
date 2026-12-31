import type { NextConfig } from "next";

/* `DIST_DIR` keeps two samples of the site apart, one for each photo frame. */
const config: NextConfig = { distDir: process.env.DIST_DIR ?? ".next" };

export default config;
