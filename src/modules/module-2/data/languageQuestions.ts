function construct(language: string) {
  return `Write a regular expression for the language L = { ${language} }.`
}

function words(condition: string, symbols = 'a, b') {
  return construct(`w ∈ {${symbols}}* | ${condition}`)
}

// Full lesson prompts in question-bank order. Keep the short summaries for browsing.
export const languageQuestions = [
  words('no two adjacent letters in w are equal') + ' Include ε and all one-letter strings.',
  words('the length of w is even'),
  words('the length of w is odd'),
  words('the length of w is at most two'),
  words('00 occurs at most once in w', '0, 1') + ' Count overlapping occurrences.',
  words('w contains at least one a and at least one b'),
  words('w ends in b and does not contain the substring aa'),
  words('the second symbol from the right in w is a'),
  words('w starts with a and ends with b'),
  words('w is nonempty and its first and last symbols are the same') + ' Include one-letter strings.',
  construct('aᵐbⁿ | m, n ≥ 0, m is even and n is odd'),
  construct('aᵐbⁿ | m, n ≥ 0 and m + n is even'),
  construct('aⁿbᵐ | n ≥ 1, m ≥ 1 and n × m ≥ 3'),
  words('w has length at least two and its first and last symbols are the same'),
  'Describe the language L denoted by (a+b)*aa(a+b)* over Σ = {a, b}. Which substring must occur in every string in L?',
  words('the length of w is a multiple of three, including zero'),
  words('the third symbol from the right in w is a'),
  construct('aⁿbᵐ | n ≥ 4 and 0 ≤ m ≤ 3'),
  words('w contains the substring 10', '0, 1'),
  words('w contains at most three occurrences of a'),
  construct('vuv | u, v ∈ {a, b}* and |v| = 2') + ' The middle string u may be empty.',
  words('no two adjacent bits in w are equal', '0, 1'),
  words('w contains an odd number of zeros', '0, 1'),
  words('w starts with 11 and has odd length', '0, 1'),
  words('w contains a, e, i, o and u in that order', 'a, b, …, z') + ' The vowels need not be consecutive.',
  words('w contains the substring abb'),
  words('w contains the substring 00', '0, 1'),
  words('the third symbol from the right in w is 0', '0, 1'),
  construct('a²ⁿb²ᵐ | n, m ≥ 0'),
  construct('aⁿbᵐ | n ≥ 1, m ≥ 1 and n + m ≥ 3'),
  words('the number of occurrences of a in w is divisible by three'),
  words('w ends in ab or ba'),
  construct('aⁿbᵐcᵖ | 0 ≤ n ≤ 4, m ≥ 2 and 0 ≤ p ≤ 2'),
]
