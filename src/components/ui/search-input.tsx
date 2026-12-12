'use client';

import { Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Input } from './input';

const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_MAX_LENGTH = 200;

interface SearchInputProps {
  value: string;
  placeholder: string;
  ariaLabel: string;
  onSearch: (search: string) => void;
  className?: string;
}

export function SearchInput({
  value,
  placeholder,
  ariaLabel,
  onSearch,
  className = '',
}: SearchInputProps): ReactNode {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    const search = draft.trim();
    if (search === value) {
      return;
    }
    const timer = setTimeout(() => onSearch(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onSearch]);

  return (
    <Input
      type="search"
      value={draft}
      maxLength={SEARCH_MAX_LENGTH}
      onChange={(event) => setDraft(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      leadingIcon={<Search className="size-4" aria-hidden />}
      className={className}
    />
  );
}
