"use client";

import { useState } from "react";
import {
  getSubjectsByUserTypeAndCurriculum,
  getCategoriesByUserTypeAndCurriculum,
  type UserType,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";

interface SubjectSelectorProps {
  selected: string[];
  onChange: (subjects: string[]) => void;
  userType?: UserType;
  curriculumVersion?: "2022" | "pre_2022" | null;
}

export default function SubjectSelector({
  selected,
  onChange,
  userType = "high_school",
  curriculumVersion = "2022",
}: SubjectSelectorProps) {
  const allSubjects = getSubjectsByUserTypeAndCurriculum(userType, curriculumVersion);
  const categories = getCategoriesByUserTypeAndCurriculum(userType, curriculumVersion);

  const [activeCategory, setActiveCategory] = useState(categories[0] ?? "공통");
  const [customInput, setCustomInput] = useState("");

  const filteredSubjects = allSubjects.filter(
    (s) => s.category === activeCategory
  );

  const toggleSubject = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((s) => s !== name));
    } else {
      if (selected.length >= 5) return;
      onChange([...selected, name]);
    }
  };

  const addCustomSubject = () => {
    const trimmed = customInput.trim();
    if (!trimmed || selected.includes(trimmed) || selected.length >= 5) return;
    onChange([...selected, trimmed]);
    setCustomInput("");
  };

  const removeSubject = (name: string) => {
    onChange(selected.filter((s) => s !== name));
  };

  return (
    <div className="space-y-5">
      {/* 선택된 과목 */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((name) => (
            <Badge
              key={name}
              variant="secondary"
              className="pl-3 pr-2 py-1.5 gap-1.5 bg-violet-600/20 text-violet-300 border-violet-600/30 hover:bg-violet-600/30"
            >
              {name}
              <button
                onClick={() => removeSubject(name)}
                className="hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
          <span className="text-xs text-muted-foreground self-center">
            {selected.length}/5 선택
          </span>
        </div>
      )}

      {/* 카테고리 탭 */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
              activeCategory === cat
                ? "bg-violet-600 text-white"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 과목 그리드 or 직접입력 */}
      {activeCategory !== "직접입력" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredSubjects.map((subject) => {
            const isSelected = selected.includes(subject.name);
            const isDisabled = !isSelected && selected.length >= 5;
            return (
              <button
                key={subject.id}
                onClick={() => toggleSubject(subject.name)}
                disabled={isDisabled}
                className={cn(
                  "px-3 py-2.5 rounded-lg text-sm font-medium transition-all border text-left",
                  isSelected
                    ? "bg-violet-600 border-violet-600 text-white"
                    : isDisabled
                    ? "bg-card border-border text-muted-foreground/40 cursor-not-allowed"
                    : "bg-card border-border text-foreground hover:border-violet-600/60 hover:bg-violet-600/10"
                )}
              >
                {subject.name}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <Label className="text-muted-foreground text-sm">과목명을 직접 입력하세요</Label>
          <div className="flex gap-2">
            <Input
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustomSubject()}
              placeholder="예: 미적분, 영어회화..."
              className="bg-card border-border"
            />
            <button
              onClick={addCustomSubject}
              disabled={!customInput.trim() || selected.length >= 5}
              className="px-3 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            최대 5개까지 선택 가능합니다
          </p>
        </div>
      )}
    </div>
  );
}
