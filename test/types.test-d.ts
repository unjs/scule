import { describe, test, assertType, expectTypeOf } from "vitest";
import type {
  SplitByCase,
  PascalCase,
  CamelCase,
  KebabCase,
  JoinByCase,
} from "../src/types";

describe("SplitByCase", () => {
  test("types", () => {
    expectTypeOf<SplitByCase<string>>().toEqualTypeOf<string[]>();
    expectTypeOf<SplitByCase<Uppercase<string>>>().toEqualTypeOf<string[]>();
    expectTypeOf<SplitByCase<Lowercase<string>>>().toEqualTypeOf<string[]>();
    expectTypeOf<SplitByCase<string & { __brand: 1 }>>().toEqualTypeOf<
      string[]
    >();
    expectTypeOf<SplitByCase<`foo${number}`>>().toEqualTypeOf<
      [`foo${number}`]
    >();
    expectTypeOf<SplitByCase<`foo${bigint}`>>().toEqualTypeOf<
      [`foo${bigint}`]
    >();
    expectTypeOf<SplitByCase<"foo", "-", ["pre"]>>().toEqualTypeOf<
      ["prefoo"]
    >();
    expectTypeOf<SplitByCase<"A b">>().toEqualTypeOf<["A b"]>();
    expectTypeOf<SplitByCase<"A\tb">>().toEqualTypeOf<["A\tb"]>();
    expectTypeOf<SplitByCase<"A\nb">>().toEqualTypeOf<["A\nb"]>();
    expectTypeOf<SplitByCase<"A\u2000b">>().toEqualTypeOf<["A\u2000b"]>();
    expectTypeOf<SplitByCase<"A\u3000b">>().toEqualTypeOf<["A\u3000b"]>();
    expectTypeOf<KebabCase<"A b">>().toEqualTypeOf<"a b">();
    expectTypeOf<KebabCase<"A\u2000b">>().toEqualTypeOf<"a\u2000b">();
    expectTypeOf<SplitByCase<"HTML5 video">>().toEqualTypeOf<["HTML5 video"]>();
    expectTypeOf<SplitByCase<"API2:beta">>().toEqualTypeOf<["API2:beta"]>();
    expectTypeOf<SplitByCase<"UTF8!">>().toEqualTypeOf<["UTF8!"]>();
    expectTypeOf<KebabCase<"HTML5 video">>().toEqualTypeOf<"html5 video">();
    expectTypeOf<KebabCase<"API2:beta">>().toEqualTypeOf<"api2:beta">();
    expectTypeOf<KebabCase<"UTF8!">>().toEqualTypeOf<"utf8!">();
    expectTypeOf<SplitByCase<"𐐀B">>().toEqualTypeOf<["𐐀B"]>();
    expectTypeOf<KebabCase<"𐐀B">>().toEqualTypeOf<"𐐨b">();
    expectTypeOf<SplitByCase<"𐐀b">>().toEqualTypeOf<["𐐀b"]>();
    expectTypeOf<KebabCase<"𐐀b">>().toEqualTypeOf<"𐐨b">();
    expectTypeOf<SplitByCase<"A𐐀b">>().toEqualTypeOf<["A", "𐐀b"]>();
    expectTypeOf<KebabCase<"A𐐀b">>().toEqualTypeOf<"a-𐐨b">();
    expectTypeOf<SplitByCase<"𐐨B">>().toEqualTypeOf<["𐐨", "B"]>();
    expectTypeOf<SplitByCase<"API2𐐨">>().toEqualTypeOf<["API2", "𐐨"]>();
    expectTypeOf<SplitByCase<`foo${string}`>>().toEqualTypeOf<string[]>();
    expectTypeOf<SplitByCase<`foo${string}Bar`>>().toEqualTypeOf<string[]>();
    expectTypeOf<SplitByCase<`foo${Uppercase<string>}Bar`>>().toEqualTypeOf<
      string[]
    >();
    type BrandedId = string & { __brand: 1 };
    expectTypeOf<SplitByCase<`foo${BrandedId}Bar`>>().toEqualTypeOf<string[]>();
    expectTypeOf<KebabCase<`foo${BrandedId}Bar`>>().toEqualTypeOf<string>();
    expectTypeOf<KebabCase<`foo${string}`>>().toEqualTypeOf<string>();
    expectTypeOf<KebabCase<`foo${string}Bar`>>().toEqualTypeOf<string>();
    expectTypeOf<PascalCase<`foo${string}`>>().toEqualTypeOf<string>();
    expectTypeOf<CamelCase<`foo${string}`>>().toEqualTypeOf<string>();
    type Repeat10<S extends string> =
      `${S}${S}${S}${S}${S}${S}${S}${S}${S}${S}`;
    type Repeat500AA = Repeat10<
      Repeat10<`${"aA"}${"aA"}${"aA"}${"aA"}${"aA"}`>
    >;
    expectTypeOf<SplitByCase<Repeat500AA>["length"]>().toEqualTypeOf<501>();
    expectTypeOf<SplitByCase<"useI18n">>().toEqualTypeOf<["use", "I18n"]>();
    expectTypeOf<SplitByCase<"I18nProvider">>().toEqualTypeOf<
      ["I18n", "Provider"]
    >();
    expectTypeOf<SplitByCase<"appK8s">>().toEqualTypeOf<["app", "K8s"]>();
    expectTypeOf<SplitByCase<"K8s">>().toEqualTypeOf<["K8s"]>();
    expectTypeOf<KebabCase<"useI18n">>().toEqualTypeOf<"use-i18n">();
    expectTypeOf<KebabCase<"I18nProvider">>().toEqualTypeOf<"i18n-provider">();
    expectTypeOf<KebabCase<"appK8s">>().toEqualTypeOf<"app-k8s">();
  });

  test("default splitters", () => {
    assertType<SplitByCase<"">>([]);
    assertType<SplitByCase<"foo">>(["foo"]);
    assertType<SplitByCase<"foo_bar-baz/qux">>(["foo", "bar", "baz", "qux"]);
    assertType<SplitByCase<"foo--bar-Baz">>(["foo", "", "bar", "Baz"]);
    assertType<SplitByCase<"foo123-bar">>(["foo123", "bar"]);
    assertType<SplitByCase<"foo1B">>(["foo1", "B"]);
    assertType<SplitByCase<"oauth2API">>(["oauth2", "API"]);
    assertType<SplitByCase<"FOO123bar">>(["FOO123", "bar"]);
    assertType<SplitByCase<"API2beta">>(["API2", "beta"]);
    assertType<SplitByCase<"foo123Bar">>(["foo123", "Bar"]);
    assertType<SplitByCase<"FOO1Bar">>(["FOO1", "Bar"]);
    assertType<SplitByCase<"123Bar">>(["123", "Bar"]);
    assertType<SplitByCase<"foo-1B">>(["foo", "1B"]);
    assertType<SplitByCase<"a1B2c">>(["a1", "B2c"]);
    assertType<SplitByCase<"useI18n">>(["use", "I18n"]);
    assertType<SplitByCase<"I18nProvider">>(["I18n", "Provider"]);
    assertType<SplitByCase<"appK8s">>(["app", "K8s"]);
    assertType<SplitByCase<"K8s">>(["K8s"]);
    assertType<SplitByCase<"fooBar">>(["foo", "Bar"]);
    assertType<SplitByCase<"fooBARBaz">>(["foo", "BAR", "Baz"]);
    assertType<SplitByCase<"FOOBar">>(["FOO", "Bar"]);
    assertType<SplitByCase<"ALink">>(["A", "Link"]);
    assertType<SplitByCase<"FOO_BAR">>(["FOO", "BAR"]);
  });

  test("custom splitters", () => {
    assertType<SplitByCase<"foo\\Bar.fuzz-FIZz", "\\" | "." | "-">>([
      "foo",
      "Bar",
      "fuzz",
      "FI",
      "Zz",
    ]);
    assertType<SplitByCase<"foo-bar-baz", "_">>(["foo-bar-baz"]);
  });
});

describe("PascalCase", () => {
  test("types", () => {
    expectTypeOf<PascalCase<string, true>>().toEqualTypeOf<string>();
    expectTypeOf<PascalCase<string[], true>>().toEqualTypeOf<string>();
  });

  test("string", () => {
    assertType<PascalCase<"", true>>("");
    assertType<PascalCase<"foo", true>>("Foo");
    assertType<PascalCase<"foo-bAr", true>>("FooBAr");
    assertType<PascalCase<"FooBARb", true>>("FooBaRb");
    assertType<PascalCase<"foo_bar-baz/qux", true>>("FooBarBazQux");
    assertType<PascalCase<"foo--bar-Baz", true>>("FooBarBaz");
    assertType<PascalCase<"FOO_BAR", true>>("FooBar");
  });

  test("array", () => {
    assertType<PascalCase<["foo", "Bar"], true>>("FooBar");
    assertType<PascalCase<["foo", "Bar", "fuzz", "FI", "Zz"], true>>(
      "FooBarFuzzFiZz",
    );
  });
});

describe("CamelCase", () => {
  test("types", () => {
    expectTypeOf<CamelCase<string, true>>().toEqualTypeOf<string>();
    expectTypeOf<CamelCase<string[], true>>().toEqualTypeOf<string>();
  });

  test("string", () => {
    assertType<CamelCase<"", true>>("");
    assertType<CamelCase<"foo", true>>("foo");
    assertType<CamelCase<"FooBARb", true>>("fooBaRb");
    assertType<CamelCase<"foo_bar-baz/qux", true>>("fooBarBazQux");
    assertType<CamelCase<"FOO_BAR", true>>("fooBar");
    assertType<CamelCase<`foo${number}`, true>>("foo42");
  });

  test("array", () => {
    assertType<CamelCase<["Foo", "Bar"], true>>("fooBar");
  });
});

describe("JoinByCase", () => {
  test("types", () => {
    expectTypeOf<JoinByCase<string, "-">>().toEqualTypeOf<string>();
    expectTypeOf<JoinByCase<string[], "-">>().toEqualTypeOf<string>();
  });

  test("string", () => {
    assertType<JoinByCase<"", "-">>("");
    assertType<JoinByCase<"foo", "-">>("foo");
    assertType<JoinByCase<"FooBARb", "-">>("foo-ba-rb");
    assertType<JoinByCase<"foo_bar-baz/qux", "-">>("foo-bar-baz-qux");
    assertType<JoinByCase<"oauth2API", "-">>("oauth2-api");
    assertType<JoinByCase<"API2beta", "-">>("api2-beta");
    assertType<JoinByCase<`foo${number}`, "-">>("foo42");
    assertType<KebabCase<`foo${number}`>>("foo42");
    assertType<KebabCase<`foo${bigint}`>>("foo42");
    assertType<KebabCase<`foo${bigint}`>>(`foo${42n}`);
    assertType<KebabCase<`foo${string}`>>("foo-bar");
    assertType<KebabCase<`foo${string}Bar`>>("foo42-bar");
    assertType<KebabCase<`foo${string & { __brand: 1 }}Bar`>>("foo42-bar");
    assertType<SplitByCase<`foo${string}Bar`>>(["foo42", "Bar"]);
  });

  test("array", () => {
    assertType<JoinByCase<["Foo", "Bar"], "-">>("foo-bar");
  });
});
