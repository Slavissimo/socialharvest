import { FaFacebook, FaInstagram, FaRedditAlien, FaXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";
import { SUPPORTED_NETWORKS, type Network } from "../lib/networks";
import { Tag } from "./ui";
import "./NetworkTags.css";

/**
 * Oficiálne logá sietí (Font Awesome Brands cez react-icons).
 * SDS medzi ikonami logá X a Redditu nemá, preto sa používajú logá značiek.
 */
export const NETWORK_LOGOS: Record<Network, IconType> = {
  Facebook: FaFacebook,
  Instagram: FaInstagram,
  X: FaXTwitter,
  Reddit: FaRedditAlien,
};

/** Zoznam podporovaných sietí; rozpoznaná sieť je zvýraznená. */
export default function NetworkTags({ active }: { active: Network | null }) {
  return (
    <div className="network-tags">
      <p id="network-tags-label" className="text-secondary text-small">
        Podporované siete:
      </p>
      <ul aria-labelledby="network-tags-label">
        {SUPPORTED_NETWORKS.map((network) => {
          const Logo = NETWORK_LOGOS[network];
          const isActive = active === network;
          return (
            <li key={network}>
              <Tag active={isActive} icon={<Logo aria-hidden="true" focusable="false" />}>
                {network === "X" ? "X (Twitter)" : network}
                {isActive && <span className="sr-only"> – rozpoznaná sieť</span>}
              </Tag>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
