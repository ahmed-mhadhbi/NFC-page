import type { MetadataRoute } from "next";
import brand from "@/config/brand.json";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, host: brand.qrDestination };
}
