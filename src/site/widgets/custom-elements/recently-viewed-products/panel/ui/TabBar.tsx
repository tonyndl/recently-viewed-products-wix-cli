import type { FC, ReactNode } from "react";
import { THEME } from "../../../../../../constants";
import { styles } from "./styles/TabBar";

export interface TabItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface TabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onSelect: (id: string) => void;
}

const TabBar: FC<TabBarProps> = ({ tabs, activeTab, onSelect }) => (
  <div style={styles.stickyWrapper}>
    <div style={styles.container}>
      {tabs.map(({ id, label, icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            style={{
              ...styles.tab,
              ...(isActive ? styles.tabActive : {}),
              color: isActive ? THEME.wixBlue : THEME.tool,
            }}
            onClick={() => onSelect(id)}
          >
            {icon}
            <span
              style={{
                ...styles.label,
                color: isActive ? THEME.wixBlue : THEME.tool,
              }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);

export default TabBar;
