import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getForwardHeaders } from "@/lib/api";

const LARAVEL_API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const logo = form.get("logo") as File | null;

    if (!logo) {
      return NextResponse.json({ message: "No logo file provided" }, { status: 422 });
    }

    const forwardForm = new FormData();
    forwardForm.append("logo", logo, logo.name);

    const session = await auth();
    const token = session?.user?.access_token;
    const forwardHeaders = await getForwardHeaders();

    const response = await fetch(`${LARAVEL_API_URL}/configurations/logo`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...forwardHeaders,
      },
      body: forwardForm,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error uploading app logo:", error);
    return NextResponse.json({ message: "Error uploading logo" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    const token = session?.user?.access_token;
    const forwardHeaders = await getForwardHeaders();

    const response = await fetch(`${LARAVEL_API_URL}/configurations/logo`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...forwardHeaders,
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error deleting app logo:", error);
    return NextResponse.json({ message: "Error deleting logo" }, { status: 500 });
  }
}
