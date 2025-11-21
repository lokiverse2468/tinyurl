import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const response = await fetch(`${API_URL}/${params.code}`, {
      redirect: 'manual',
    });

    if (response.status === 404) {
      return NextResponse.json(
        { error: 'Not found' },
        { status: 404 }
      );
    }

    if (response.status === 302 || response.status === 301) {
      const location = response.headers.get('location');
      if (location) {
        return NextResponse.redirect(location, { status: 302 });
      }
    }

    return NextResponse.json(
      { error: 'Failed to redirect' },
      { status: 500 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to redirect' },
      { status: 500 }
    );
  }
}
