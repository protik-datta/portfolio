import type { CSSProperties } from "react";
import Image from "next/image";
import { skillLogo, symbols } from "@/data/skill-icons";
import styles from "./Skills.module.css";

interface Props {
  skill: { name: string; icon: string };
  index: number;
  distance: number;
}

export function SkillChip({ skill, index, distance }: Props) {
  const logo = skillLogo(skill);
  const Icon = symbols[skill.icon as keyof typeof symbols] ?? symbols.Code2;
  return (
    <li
      className={styles.skill}
      style={{ "--slot": index, "--distance": distance } as CSSProperties}
      tabIndex={0}
    >
      <span className={styles.mark}>
        {logo ? (
          <Image src={logo} alt="" width={26} height={26} unoptimized />
        ) : (
          <Icon size={23} strokeWidth={1.6} aria-hidden="true" />
        )}
      </span>
      <span className={styles.name}>{skill.name}</span>
    </li>
  );
}
