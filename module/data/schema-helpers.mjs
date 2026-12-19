const { SchemaField, NumberField, StringField, BooleanField } = foundry.data.fields;

export const text = () => new StringField({ required: true, nullable: false, blank: true, initial: "" });
export const flag = () => new BooleanField({ required: true, initial: false });
export const rank = (initial) =>
  new NumberField({ required: true, nullable: false, integer: true, min: 1, max: 3, initial });
export const count = (initial, min = 0) =>
  new NumberField({ required: true, nullable: false, integer: true, min, initial });

export const numbered = (prefix, amount) => Array.from({ length: amount }, (_, i) => `${prefix}_${i + 1}`);
export const group = (keys, factory) =>
  new SchemaField(Object.fromEntries(keys.map((key) => [key, factory(key)])));
