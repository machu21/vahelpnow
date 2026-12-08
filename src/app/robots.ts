import type { MetadataRoute } from "next";
import { robotsConfig } from "@/services/indexing";

export default function robots(): MetadataRoute.Robots {
  return robotsConfig(process.env.VERCEL_ENV);
}
