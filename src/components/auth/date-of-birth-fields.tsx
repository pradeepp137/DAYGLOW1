"use client";

import { useMemo } from "react";
import { calculateAge, localDateKey } from "@/lib/date";
import { Input } from "@/components/ui/input";

export function DateOfBirthFields({
  id,
  name,
  value,
  onChange,
  required = true
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const maxDate = useMemo(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return localDateKey(yesterday);
  }, []);
  const age = calculateAge(value);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="min-w-0">
        <label className="label" htmlFor={id}>Date of birth</label>
        <Input
          id={id}
          name={name}
          type="date"
          value={value}
          max={maxDate}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          autoComplete="bday"
        />
      </div>
      <div className="min-w-0">
        <label className="label" htmlFor={`${id}-age`}>Age</label>
        <Input
          id={`${id}-age`}
          type="number"
          value={age !== null && age >= 0 ? age : ""}
          readOnly
          placeholder="Calculated automatically"
          className="bg-neutral-50"
          aria-describedby={`${id}-age-note`}
        />
        <p id={`${id}-age-note`} className="mt-1 text-xs font-semibold text-neutral-500">
          Calculated from your date of birth.
        </p>
      </div>
    </div>
  );
}
