import { useSettings } from '../../hooks/useSettings'
import type { PiMode } from '../../types/circle'
import { Segmented } from './Segmented'

const PI_OPTIONS: { value: PiMode; label: string; title: string }[] = [
  { value: 'exact', label: 'π แบบติดค่า', title: 'แสดงคำตอบในรูป π (ค่าตรง) พร้อมค่าประมาณ' },
  { value: 'approx314', label: 'π ≈ 3.14', title: 'ใช้ π ≈ 3.14 แบบในหนังสือเรียน' },
  { value: 'mathPi', label: 'π ≈ 3.14159…', title: 'ใช้ค่า π ละเอียด (Math.PI)' },
]

/** π mode + decimal places, shared by every page. */
export function SettingsBar({ compact = false }: { compact?: boolean }) {
  const { piMode, setPiMode, decimals, setDecimals } = useSettings()
  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'gap-y-3'}`}>
      <Segmented ariaLabel="รูปแบบค่า π" size="sm" value={piMode} options={PI_OPTIONS} onChange={setPiMode} />
      <Segmented
        ariaLabel="จำนวนทศนิยม"
        size="sm"
        value={decimals}
        options={[2, 3, 4].map((d) => ({ value: d, label: `${d} ตำแหน่ง`, title: `ปัดเศษทศนิยม ${d} ตำแหน่ง` }))}
        onChange={setDecimals}
      />
    </div>
  )
}
