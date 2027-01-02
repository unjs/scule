type Splitter = "-" | "_" | "/" | ".";
type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type IsUppercase<S extends string> = S extends Digit
  ? undefined
  : S extends Lowercase<S>
    ? false
    : true;
type NextUpper<
  IsUpper extends boolean | undefined,
  PrevUpper extends boolean | undefined,
> = IsUpper extends undefined ? PrevUpper : IsUpper;
type SplitByCaseLoop<
  T extends string,
  Separator extends string,
  Parts extends string[] = [],
  BuffInit extends string = "",
  BuffLast extends string = "",
  PrevUpper extends boolean | undefined = undefined,
  PrevSplitter extends boolean | undefined = undefined,
> = T extends `${infer Char}${infer Rest}`
  ? Char extends Separator
    ? SplitByCaseLoop<
        Rest,
        Separator,
        [...Parts, `${BuffInit}${BuffLast}`],
        "",
        "",
        undefined,
        PrevSplitter
      >
    : PrevSplitter extends false
      ? PrevUpper extends false
        ? IsUppercase<Char> extends true
          ? SplitByCaseLoop<
              Rest,
              Separator,
              [...Parts, `${BuffInit}${BuffLast}`],
              "",
              Char,
              true,
              false
            >
          : SplitByCaseLoop<
              Rest,
              Separator,
              Parts,
              `${BuffInit}${BuffLast}`,
              Char,
              NextUpper<IsUppercase<Char>, PrevUpper>,
              false
            >
        : PrevUpper extends true
          ? IsUppercase<Char> extends false
            ? BuffInit extends ""
              ? SplitByCaseLoop<
                  Rest,
                  Separator,
                  Parts,
                  `${BuffInit}${BuffLast}`,
                  Char,
                  false,
                  false
                >
              : IsUppercase<BuffLast> extends true
                ? SplitByCaseLoop<
                    Rest,
                    Separator,
                    [...Parts, BuffInit],
                    BuffLast,
                    Char,
                    false,
                    false
                  >
                : SplitByCaseLoop<
                    Rest,
                    Separator,
                    [...Parts, `${BuffInit}${BuffLast}`],
                    "",
                    Char,
                    false,
                    false
                  >
            : SplitByCaseLoop<
                Rest,
                Separator,
                Parts,
                `${BuffInit}${BuffLast}`,
                Char,
                NextUpper<IsUppercase<Char>, PrevUpper>,
                false
              >
          : SplitByCaseLoop<
              Rest,
              Separator,
              Parts,
              `${BuffInit}${BuffLast}`,
              Char,
              NextUpper<IsUppercase<Char>, PrevUpper>,
              false
            >
      : SplitByCaseLoop<
          Rest,
          Separator,
          Parts,
          `${BuffInit}${BuffLast}`,
          Char,
          NextUpper<IsUppercase<Char>, PrevUpper>,
          false
        >
  : [...Parts, `${BuffInit}${BuffLast}`];
type CapitalizedWords<
  T extends readonly string[],
  Accumulator extends string = "",
  Normalize extends boolean | undefined = false,
> = T extends readonly [infer F extends string, ...infer R extends string[]]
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
> = T extends readonly [infer F extends string, ...infer R extends string[]]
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
        ? SplitByCaseLoop<T, Separator>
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
    : Uncapitalize<PascalCase<T, Normalize>>;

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
