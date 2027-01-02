type Splitter = "-" | "_" | "/" | ".";
type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Whitespace =
  | " "
  | "\t"
  | "\n"
  | "\r"
  | "\f"
  | "\v"
  | "\u00A0"
  | "\u1680"
  | "\u2000"
  | "\u2001"
  | "\u2002"
  | "\u2003"
  | "\u2004"
  | "\u2005"
  | "\u2006"
  | "\u2007"
  | "\u2008"
  | "\u2009"
  | "\u200A"
  | "\u2028"
  | "\u2029"
  | "\u202F"
  | "\u205F"
  | "\u3000"
  | "\uFEFF";
type CharKind = "upper" | "lower" | "none";
type CharCase = "upper1" | "upper2" | "lower" | "none";
type SplitterState = "no" | "none";
type IsBroadString<S extends string> = S extends `${number}` | `${bigint}`
  ? false
  : Record<never, never> extends Record<S, 1>
    ? true
    : string extends S
      ? true
      : Lowercase<string> extends S
        ? true
        : Uppercase<string> extends S
          ? true
          : Capitalize<string> extends S
            ? true
            : Uncapitalize<string> extends S
              ? true
              : false;
type IsUncased<S extends string> =
  S extends Lowercase<S> ? (S extends Uppercase<S> ? true : false) : false;
type ConsumeChar<T extends string> = T extends `${infer C1}${infer Rest}`
  ? IsBroadString<C1> extends true
    ? []
    : IsUncased<C1> extends true
      ? Rest extends `${infer C2}${infer Tail}`
        ? IsBroadString<C2> extends true
          ? [C1, Rest]
          : IsUncased<C2> extends true
            ? IsUncased<`${C1}${C2}`> extends false
              ? [`${C1}${C2}`, Tail]
              : [C1, Rest]
            : [C1, Rest]
        : [C1, Rest]
      : [C1, Rest]
  : [];
type CaseOf<S extends string> = S extends Whitespace
  ? "lower"
  : S extends Digit | `${number}` | `${bigint}`
    ? "none"
    : S extends Lowercase<S>
      ? "lower"
      : "upper";
type NextCase<
  Current extends CharKind,
  Prev extends CharCase,
> = Current extends "none"
  ? Prev
  : Current extends "upper"
    ? Prev extends "upper1" | "upper2"
      ? "upper2"
      : "upper1"
    : "lower";
type SeedBuffer<
  S extends string,
  Init extends string = "",
  Last extends string = "",
  Case extends CharCase = "none",
> = S extends ""
  ? [Init, Last, Case]
  : ConsumeChar<S> extends [
        infer Char extends string,
        infer Rest extends string,
      ]
    ? SeedBuffer<Rest, `${Init}${Last}`, Char, NextCase<CaseOf<Char>, Case>>
    : [];
type StepChar<
  Char extends string,
  Separator extends string,
  Parts extends string[],
  BuffInit extends string,
  BuffLast extends string,
  PrevCase extends CharCase,
  PrevSplitter extends SplitterState,
> = Char extends Separator
  ? [[...Parts, `${BuffInit}${BuffLast}`], "", "", "none", PrevSplitter]
  : PrevSplitter extends "no"
    ? PrevCase extends "lower"
      ? CaseOf<Char> extends "upper"
        ? [[...Parts, `${BuffInit}${BuffLast}`], "", Char, "upper1", "no"]
        : [
            Parts,
            `${BuffInit}${BuffLast}`,
            Char,
            NextCase<CaseOf<Char>, PrevCase>,
            "no",
          ]
      : PrevCase extends "upper1" | "upper2"
        ? CaseOf<Char> extends "lower"
          ? BuffInit extends ""
            ? [Parts, `${BuffInit}${BuffLast}`, Char, "lower", "no"]
            : CaseOf<BuffLast> extends "upper"
              ? [[...Parts, BuffInit], BuffLast, Char, "lower", "no"]
              : PrevCase extends "upper2"
                ? Char extends Uppercase<Char>
                  ? [Parts, `${BuffInit}${BuffLast}`, Char, "lower", "no"]
                  : [
                      [...Parts, `${BuffInit}${BuffLast}`],
                      "",
                      Char,
                      "lower",
                      "no",
                    ]
                : [Parts, `${BuffInit}${BuffLast}`, Char, "lower", "no"]
          : [
              Parts,
              `${BuffInit}${BuffLast}`,
              Char,
              NextCase<CaseOf<Char>, PrevCase>,
              "no",
            ]
        : [
            Parts,
            `${BuffInit}${BuffLast}`,
            Char,
            NextCase<CaseOf<Char>, PrevCase>,
            "no",
          ]
    : [
        Parts,
        `${BuffInit}${BuffLast}`,
        Char,
        NextCase<CaseOf<Char>, PrevCase>,
        "no",
      ];
type SplitByCaseLoop<
  T extends string,
  Separator extends string,
  Parts extends string[] = [],
  BuffInit extends string = "",
  BuffLast extends string = "",
  PrevCase extends CharCase = "none",
  PrevSplitter extends SplitterState = "none",
> = T extends ""
  ? [...Parts, `${BuffInit}${BuffLast}`]
  : ConsumeChar<T> extends [infer C1 extends string, infer R1 extends string]
    ? StepChar<
        C1,
        Separator,
        Parts,
        BuffInit,
        BuffLast,
        PrevCase,
        PrevSplitter
      > extends [
        infer P1 extends string[],
        infer BI1 extends string,
        infer BL1 extends string,
        infer PC1 extends CharCase,
        infer PS1 extends SplitterState,
      ]
      ? R1 extends ""
        ? [...P1, `${BI1}${BL1}`]
        : ConsumeChar<R1> extends [
              infer C2 extends string,
              infer R2 extends string,
            ]
          ? StepChar<C2, Separator, P1, BI1, BL1, PC1, PS1> extends [
              infer P2 extends string[],
              infer BI2 extends string,
              infer BL2 extends string,
              infer PC2 extends CharCase,
              infer PS2 extends SplitterState,
            ]
            ? SplitByCaseLoop<R2, Separator, P2, BI2, BL2, PC2, PS2>
            : string[]
          : string[]
      : string[]
    : string[];
type CapitalizedWords<
  T extends readonly string[],
  Accumulator extends string = "",
  Normalize extends boolean | undefined = false,
> = string[] extends T
  ? string
  : T extends readonly [infer F extends string, ...infer R extends string[]]
    ? CapitalizedWords<
        R,
        `${Accumulator}${Capitalize<Normalize extends true ? Lowercase<F> : F>}`,
        Normalize
      >
    : Accumulator;
type JoinLowercaseWords<
  T extends readonly string[],
  Joiner extends string,
  Accumulator extends string = "",
> = string[] extends T
  ? string
  : T extends readonly [infer F extends string, ...infer R extends string[]]
    ? Accumulator extends ""
      ? JoinLowercaseWords<R, Joiner, `${Accumulator}${Lowercase<F>}`>
      : JoinLowercaseWords<R, Joiner, `${Accumulator}${Joiner}${Lowercase<F>}`>
    : Accumulator;

export type CaseOptions = {
  normalize?: boolean;
};

export type SplitByCase<
  T,
  Separator extends string = Splitter,
  Accumulator extends unknown[] = [],
> = string extends Separator
  ? string[]
  : string extends T
    ? string[]
    : T extends ""
      ? Accumulator extends []
        ? []
        : Accumulator
      : T extends string
        ? Accumulator extends [
            ...infer InitParts extends string[],
            infer LastPart extends string,
          ]
          ? SeedBuffer<LastPart> extends [
              infer BuffInit extends string,
              infer BuffLast extends string,
              infer PrevCase extends CharCase,
            ]
            ? SplitByCaseLoop<
                T,
                Separator,
                InitParts,
                BuffInit,
                BuffLast,
                PrevCase,
                LastPart extends "" ? "none" : "no"
              >
            : string[]
          : SplitByCaseLoop<T, Separator>
        : string[];

export type JoinByCase<T, Joiner extends string> = string extends T
  ? string
  : string[] extends T
    ? string
    : T extends string
      ? SplitByCase<T> extends readonly string[]
        ? JoinLowercaseWords<SplitByCase<T>, Joiner>
        : never
      : T extends readonly string[]
        ? JoinLowercaseWords<T, Joiner>
        : never;

export type PascalCase<
  T,
  Normalize extends boolean | undefined = false,
> = string extends T
  ? string
  : string[] extends T
    ? string
    : T extends string
      ? SplitByCase<T> extends readonly string[]
        ? CapitalizedWords<SplitByCase<T>, "", Normalize>
        : never
      : T extends readonly string[]
        ? CapitalizedWords<T, "", Normalize>
        : never;

export type CamelCase<
  T,
  Normalize extends boolean | undefined = false,
> = string extends T
  ? string
  : string[] extends T
    ? string
    : PascalCase<T, Normalize> extends infer P extends string
      ? string extends P
        ? string
        : Uncapitalize<P>
      : never;

export type KebabCase<
  T extends string | readonly string[],
  Joiner extends string = "-",
> = JoinByCase<T, Joiner>;

export type SnakeCase<T extends string | readonly string[]> = JoinByCase<
  T,
  "_"
>;

export type TrainCase<
  T,
  Normalize extends boolean | undefined = false,
  Joiner extends string = "-",
> = string extends T
  ? string
  : string[] extends T
    ? string
    : T extends string
      ? SplitByCase<T> extends readonly string[]
        ? CapitalizedWords<SplitByCase<T>, Joiner>
        : never
      : T extends readonly string[]
        ? CapitalizedWords<T, Joiner, Normalize>
        : never;

export type FlatCase<
  T extends string | readonly string[],
  Joiner extends string = "",
> = JoinByCase<T, Joiner>;
