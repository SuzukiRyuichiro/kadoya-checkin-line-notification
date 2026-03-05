import { TallyWebhookPayload } from "./types";

export interface Env {
	TALLY_WEBHOOK_SIGNATURE: string;
	LINE_CHANNEL_ACCESS_TOKEN: string;
	LINE_CHANNEL_SECRET: string;
	LINE_NOTIFICATION_GROUP_ID: string;
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		if (request.method !== "POST") {
			return new Response("Hello World! (Send a POST request for webhooks)");
		}

		try {
			const signature = request.headers.get("tally-signature");
			if (!signature) {
				return new Response("Missing signature", { status: 401 });
			}

			const signingSecret = env.TALLY_WEBHOOK_SIGNATURE;
			if (!signingSecret) {
				console.error("TALLY_WEBHOOK_SIGNATURE is not set");
				return new Response("Configuration error", { status: 500 });
			}

			// Use raw text for signature verification to avoid JSON formatting mismatches
			const payload = await request.json() as TallyWebhookPayload;

			// Verify HMAC-SHA256 signature
			const encoder = new TextEncoder();
			const key = await crypto.subtle.importKey(
				"raw",
				encoder.encode(signingSecret),
				{ name: "HMAC", hash: "SHA-256" },
				false,
				["verify"]
			);

			const signatureBuffer = Uint8Array.from(atob(signature), (c) =>
				c.charCodeAt(0)
			);

			const isValid = await crypto.subtle.verify(
				"HMAC",
				key,
				signatureBuffer,
				encoder.encode(JSON.stringify(payload))
			);

			if (!isValid) {
				console.warn("Invalid signature received");
				return new Response("Invalid signature", { status: 401 });
			}

			const messageObject = createLineMessage(payload);

			console.log("Sending LINE message...");
			await sendLineMessage(messageObject, env);

			return new Response("Webhook received and LINE notification sent", { status: 200 });
		} catch (e) {
			console.error("Error processing webhook:", e);
			return new Response("Internal Server Error", { status: 500 });
		}
	},
} satisfies ExportedHandler<Env>;

type MessageObject = { text: string, photoUrl: string | null }

const createLineMessage = (payload: TallyWebhookPayload): MessageObject => {
	const fields = payload.data.fields;

	const getFieldValue = (labelPart: string) => {
		const field = fields.find((f) => f.label.includes(labelPart));
		return field?.value;
	};

	const name = getFieldValue("Full name") || "未入力";
	const checkIn = getFieldValue("Check in date") || "未入力";
	const checkOut = getFieldValue("Check out date") || "未入力";
	const passportNumber = getFieldValue("Passport number") || "未入力";

	// Handle Age calculation
	const dob = getFieldValue("Date of birth") as string | null;
	let ageText = "未入力";
	if (dob) {
		const birthDate = new Date(dob);
		const today = new Date();
		let age = today.getFullYear() - birthDate.getFullYear();
		const m = today.getMonth() - birthDate.getMonth();
		if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
			age--;
		}
		ageText = `${age}歳`;
	}

	// Handle Nationality (Dropdown)
	const nationalityField = fields.find((f) => f.label.includes("Nationality"));
	const nationalityId = Array.isArray(nationalityField?.value)
		? (nationalityField.value[0] as string)
		: null;
	const nationality =
		nationalityField?.options?.find((o) => o.id === nationalityId)?.text ||
		"未入力";

	// Handle Passport photo (File Upload)
	const photoField = fields.find((f) => f.label.includes("Passport photo"));
	const files = photoField?.value as any[] | null;
	const photoUrl = files?.[0]?.url;

	return {
		text: [
			"🔔 新しいチェックインがありました",
			`氏名: ${name}`,
			`年齢: ${ageText}`,
			`国籍: ${nationality}`,
			`パスポート番号: ${passportNumber}`,
			`期間: ${checkIn} 〜 ${checkOut}`,
		].join("\n"), photoUrl
	};
};

const sendLineMessage = async (messageObject: MessageObject, env: Env) => {
	const url = "https://api.line.me/v2/bot/message/push";

	const messages: { type: 'text' | 'image', text?: string, originalContentUrl?: string, previewImageUrl?: string }[] = [
		{
			type: "text",
			text: messageObject.text,
		},
	]

	if (messageObject.photoUrl) {
		messages.push({
			type: "image",
			originalContentUrl: messageObject.photoUrl,
			previewImageUrl: messageObject.photoUrl
		});
	}

	console.log({ messages });

	const body = {
		to: env.LINE_NOTIFICATION_GROUP_ID,
		messages,
	}

	const response = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Authorization": `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}`,
		},
		body: JSON.stringify(body),
	});

	if (!response.ok) {
		const errorText = await response.text();
		console.error("LINE API Error:", errorText);
		throw new Error(`LINE API responded with status ${response.status}`);
	}
};
