import {NextRequest} from "next/server";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {}
