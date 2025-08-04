// app/api/settings/route.ts
import { NextResponse } from "next/server";
import { configManager } from "@/services/configManager"; // Asegúrate de que el path sea correcto

export async function GET() {
  try {
    const definitions = configManager.getAllDefinitions();
    const keys = definitions.map(def => def.key);
    const settings = await configManager.getMultiple(keys);

    return NextResponse.json({
      data: {
        settings
      }
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}
