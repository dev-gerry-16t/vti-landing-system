"use client";

import { useEffect } from "react";

import { listenWhatsAppClicks } from "@/lib/analytics";

/** Mide los clics a WhatsApp de todo el sitio (`whatsapp_click`, spec 012). */
export function WhatsAppClicks() {
  useEffect(() => listenWhatsAppClicks(), []);
  return null;
}
