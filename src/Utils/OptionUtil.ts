export class OptionUtil {
  static hasValue<Value>(value: Value | undefined): value is Value {
    return value !== undefined;
  }

  static hasItems<Item>(items: Item[]): boolean {
    return items.length > 0;
  }
}
