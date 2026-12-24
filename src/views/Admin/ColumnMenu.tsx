import React from 'react'
import { FiArrowDown, FiArrowUp, FiChevronDown } from 'react-icons/fi'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/shadcn/dropdown-menu'
import { TableHead } from '../../components/shadcn/table'

export type Option = { value: string; label: string }

type Choice = {
  value: string // '' when nothing is chosen
  options: Option[]
  onChange: (_value: string) => void
}

const Choices: React.FC<Choice & { title: string }> = ({
  title,
  value,
  options,
  onChange,
}) => (
  <DropdownMenuGroup>
    <DropdownMenuLabel>{title}</DropdownMenuLabel>
    <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
      {options.map((option) => (
        <DropdownMenuRadioItem
          key={option.value}
          value={option.value}
          closeOnClick
          className="cursor-pointer py-1.5"
        >
          {option.label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  </DropdownMenuGroup>
)

// A column header that opens a menu to sort by the column, filter it, or
// both. The header shows the chosen filter and the direction of the sort.
const ColumnMenu: React.FC<{
  label: string
  sort?: Choice // the values are 'asc' and 'desc'
  filter?: Choice
  className?: string
}> = ({ label, sort, filter, className }) => {
  const chosen =
    filter?.value &&
    filter.options.find(({ value }) => value === filter.value)?.label

  return (
    <TableHead
      className={className}
      aria-sort={
        sort?.value
          ? sort.value === 'asc'
            ? 'ascending'
            : 'descending'
          : undefined
      }
    >
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={`inline-flex items-center gap-1 h-8 -mx-1.5 px-1.5 rounded-md cursor-pointer hover:bg-muted data-popup-open:bg-muted ${
            chosen || sort?.value ? 'text-link' : ''
          }`}
        >
          {label}
          {chosen && `: ${chosen}`}
          {sort?.value === 'asc' && <FiArrowUp aria-hidden />}
          {sort?.value === 'desc' && <FiArrowDown aria-hidden />}
          {!sort?.value && (
            <FiChevronDown aria-hidden className="text-muted-foreground" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-auto min-w-44">
          {sort && <Choices title="Ordina" {...sort} />}
          {sort && filter && <DropdownMenuSeparator />}
          {filter && <Choices title="Filtra" {...filter} />}
        </DropdownMenuContent>
      </DropdownMenu>
    </TableHead>
  )
}

export default ColumnMenu
