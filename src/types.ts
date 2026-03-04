export interface TallyWebhookPayload {
	eventId: string;
	eventType: string;
	createdAt: string;
	data: TallyData;
}

export interface TallyData {
	responseId: string;
	submissionId: string;
	respondentId: string;
	formId: string;
	formName: string;
	createdAt: string;
	fields: TallyField[];
}

export type TallyFieldValue = string | string[] | boolean | TallyFile[] | null;

export interface TallyField {
	key: string;
	label: string;
	type: string;
	value: TallyFieldValue;
	options?: TallyOption[];
}

export interface TallyOption {
	id: string;
	text: string;
	isOtherOption?: boolean;
	optionId?: string;
}

export interface TallyFile {
	id: string;
	name: string;
	url: string;
	mimeType: string;
	size: number;
}
