export default {
	async fetch(request, env, ctx): Promise<Response> {
		console.log(`Received ${request.method} request to ${request.url}`);

		if (request.method === "POST") {
			try {
				const body = await request.json();
				console.log("Payload:", JSON.stringify(body, null, 2));
				return new Response("Webhook received successfully", { status: 200 });
			} catch (e) {
				console.error("Error parsing JSON body:", e);
				return new Response("Invalid JSON", { status: 400 });
			}
		}

		return new Response("Hello World! (Send a POST request for webhooks)");
	},
} satisfies ExportedHandler<Env>;
