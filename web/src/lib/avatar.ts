// Avatar upload: crop to a centred square, scale to 256 px in the browser, upload.
import { api, type Me } from '#lib/api.ts';

async function resize(file: File): Promise<Blob> {
	const bitmap = await createImageBitmap(file);
	const side = Math.min(bitmap.width, bitmap.height);
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 256;
	const ctx = canvas.getContext('2d')!;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
	const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.88));
	if (blob && blob.type === 'image/webp') return blob;
	return new Promise((r) => canvas.toBlob((b) => r(b!), 'image/png'));
}

export async function uploadAvatar(file: File): Promise<Me> {
	const form = new FormData();
	form.append('avatar', await resize(file), 'avatar');
	return api<Me>('/me/avatar', { method: 'PUT', body: form });
}

export const AVATAR_TYPES = 'image/png,image/jpeg,image/webp,image/gif';
