"use client";

import { useSyncExternalStore } from "react";
import { ganjeh } from "./ganjeh";

const NOTHING: readonly string[] = [];

/** The ids in گنجه‌ی من. On the server, and until the page is running, nobody knows them: `[]`. */
export const useGanjeh = () => useSyncExternalStore(ganjeh.subscribe, ganjeh.ids, () => NOTHING);
