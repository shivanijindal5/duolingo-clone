"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { LearningPath } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { UnitBanner } from "@/components/path/UnitBanner";
import { SkillNode } from "@/components/path/SkillNode";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button3D } from "@/components/ui/Button3D";
import { Mascot } from "@/components/ui/Mascot";

export default function LearnPage() {
  const [path, setPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPath = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPath();
      setPath(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load learning path");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPath();
  }, []);

  return (
    <AppShell>
      {loading && (
        <div className="max-w-xl mx-auto flex flex-col gap-6">
          <Skeleton className="h-28 w-full" />
          <div className="flex flex-col items-center gap-6">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-20 w-20 rounded-full" />
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-md mx-auto text-center py-12">
          <Mascot mood="sad" size={88} className="mx-auto mb-4" />
          <p className="font-extrabold text-lg mb-2">Could not connect to backend</p>
          <p className="text-sm text-duo-muted mb-5">{error}</p>
          <Button3D onClick={loadPath}>Retry</Button3D>
        </div>
      )}

      {!loading && !error && path && (
        <div className="max-w-xl mx-auto pb-16">
          {path.units.map((unit) => (
            <section key={unit.id} className="mb-10">
              <UnitBanner unit={unit} />
              <div className="flex flex-col items-center">
                {unit.skills.map((skill, idx) => (
                  <SkillNode
                    key={skill.id}
                    skill={skill}
                    index={idx}
                    unitColor={unit.color_hex}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}
