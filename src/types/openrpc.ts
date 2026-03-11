export type JsonSchema = {
  $ref?: string;
  additionalProperties?: boolean | JsonSchema;
  allOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  const?: unknown;
  default?: unknown;
  description?: string;
  enum?: unknown[];
  examples?: unknown[];
  format?: string;
  items?: JsonSchema | JsonSchema[];
  oneOf?: JsonSchema[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  title?: string;
  type?: string | string[];
};

export type ContentDescriptor = {
  description?: string;
  name: string;
  required?: boolean;
  schema?: JsonSchema;
  summary?: string;
};

export type MethodObject = {
  description?: string;
  name: string;
  paramStructure?: "by-name" | "by-position" | "either";
  params: ContentDescriptor[];
  result: ContentDescriptor;
  summary?: string;
};

export type OpenRPCDocument = {
  components?: {
    schemas?: Record<string, JsonSchema>;
  };
  info: {
    title: string;
    version: string;
  };
  methods: MethodObject[];
  openrpc: string;
};
