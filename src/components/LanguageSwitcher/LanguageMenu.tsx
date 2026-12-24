import React, { useId } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../shadcn/dropdown-menu'
import { languages, type Language } from './languages'

type LanguageMenuProps = {
  current: Language
  onChange: (_code: string) => void
  children: React.ReactElement // the button that opens the menu
}

// The menu itself, in its own file so its code (about 40 KB) is downloaded
// only by who opens it. See LanguageSwitcher.
const LanguageMenu: React.FC<LanguageMenuProps> = ({
  current,
  onChange,
  children,
}) => {
  const id = useId()

  return (
    // Not modal: the page behind stays usable, and scrolls, while it is open.
    <DropdownMenu modal={false} defaultOpen defaultTriggerId={id}>
      <DropdownMenuTrigger id={id} render={children} />
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={current.code} onValueChange={onChange}>
          {languages.map((lang) => (
            <DropdownMenuRadioItem
              key={lang.code}
              value={lang.code}
              closeOnClick
              className="cursor-pointer gap-2 py-2 pl-3"
            >
              <span aria-hidden>{lang.flag}</span>
              {lang.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default LanguageMenu
