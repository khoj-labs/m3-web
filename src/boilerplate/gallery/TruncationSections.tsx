import CompactNumber from "@/boilerplate/common/CompactNumber"
import PageHeader from "@/boilerplate/common/PageHeader"
import TruncatedText from "@/boilerplate/common/TruncatedText"
import { Row, Section } from "@/gallery/Section"
import Snippet from "./Snippet"

const LONG = "Quarterly retention review for the enterprise onboarding cohort, including every follow-up note"
const PATH = "/Users/someone/code/khojlabs/m3-web/src/boilerplate/gallery/TruncationSections.tsx"
const NON_LATIN = "सभी उपयोगकर्ताओं के लिए मासिक रिपोर्ट और विश्लेषण का विस्तृत सारांश यहाँ दिया गया है"
const CJK = "第四季度客户留存分析报告，包括所有后续跟进说明和负责人备注"
const ARABIC = "تقرير شهري مفصل عن جميع المستخدمين مع ملخص التحليلات والملاحظات الختامية"
const UNBROKEN = "A".repeat(500)
const SIZES = [
  ["Phone (w-80)", "w-80"],
  ["Desktop (w-full max-w-3xl)", "w-full max-w-3xl"],
] as const

export function TruncatedTextSection() {
  return (
    <Section name="TruncatedText" title="TruncatedText">
      {SIZES.map(([label, width]) => (
        <Row key={label} label={label} className="flex-col items-start">
          <div className={`${width} flex flex-col gap-3`}>
            <TruncatedText>Short, fits: no tooltip</TruncatedText>
            <TruncatedText>{LONG}</TruncatedText>
            <TruncatedText>{PATH}</TruncatedText>
            <TruncatedText lines={2}>{LONG}</TruncatedText>
            <TruncatedText lines={3}>{NON_LATIN}</TruncatedText>
            <TruncatedText>{CJK}</TruncatedText>
            <TruncatedText lang="ar" dir="rtl">{ARABIC}</TruncatedText>
            <TruncatedText lines={2}>{UNBROKEN}</TruncatedText>
          </div>
        </Row>
      ))}
      <Row label="Edge: 500-char unbroken title in PageHeader" className="flex-col items-start">
        <div className="w-full max-w-3xl"><PageHeader title={UNBROKEN} /></div>
      </Row>
      <Snippet code={`import TruncatedText from "@/m3-web/boilerplate/common/TruncatedText"

<TruncatedText>{conversation.title}</TruncatedText>        // one line, ellipsis
<TruncatedText lines={2}>{message.preview}</TruncatedText> // two lines
// The full text shows on hover and focus (tap on touch screens) only when it is cut.`} />
    </Section>
  )
}

const VALUES = [0, 7, 999, 12_345, 1_234_567, 3.4e9, 5.6e12, 1e15, -48_200, 1234.5]

export function CompactNumberSection() {
  return (
    <Section name="CompactNumber" title="CompactNumber">
      {SIZES.map(([label, width]) => (
        <Row key={label} label={label} className="flex-col items-start">
          <table className={`${width} text-sm`}>
            <tbody>
              {VALUES.map((v) => (
                <tr key={v}>
                  <td className="py-1 text-md-on-surface-variant">{v}</td>
                  <td className="py-1 text-right"><CompactNumber value={v} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Row>
      ))}
      <Row label="Edge: wide table in an overflow-auto wrapper (no page-level scroll)" className="flex-col items-start">
        <div data-testid="wide-table-wrapper" className="w-80 overflow-auto rounded-xl border border-border">
          <table className="w-[900px] text-sm">
            <tbody>
              {VALUES.slice(0, 5).map((v) => (
                <tr key={v}>
                  <td className="py-1 pl-2 text-md-on-surface-variant">{v}</td>
                  <td className="py-1 pr-2 text-right"><CompactNumber value={v} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Row>
      <Snippet code={`import CompactNumber from "@/m3-web/boilerplate/common/CompactNumber"

<td className="text-right"><CompactNumber value={run.tokens} /></td>
// 1234567 shows "1.2M"; hover, focus or tap shows 1,234,567. Screen readers read the exact value.`} />
    </Section>
  )
}
