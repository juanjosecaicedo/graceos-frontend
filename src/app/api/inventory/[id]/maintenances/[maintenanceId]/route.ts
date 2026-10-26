import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; maintenanceId: string }> }
) {
  try {
    const { id, maintenanceId } = await params;
    const { data } = await api.get(`/inventories/${id}/maintenances/${maintenanceId}`);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; maintenanceId: string }> }
) {
  try {
    const { id, maintenanceId } = await params;
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const forwardForm = new FormData();
      for (const [key, value] of form.entries()) {
        forwardForm.append(key, value);
      }
      // Laravel handles multipart PUT via POST + _method=PUT
      forwardForm.append("_method", "PUT");

      const { data } = await api.post(`/inventories/${id}/maintenances/${maintenanceId}`, forwardForm, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return NextResponse.json(data);
    }

    const body = await request.json();
    const { data } = await api.put(`/inventories/${id}/maintenances/${maintenanceId}`, body);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; maintenanceId: string }> }
) {
  try {
    const { id, maintenanceId } = await params;
    const { data } = await api.delete(`/inventories/${id}/maintenances/${maintenanceId}`);
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
