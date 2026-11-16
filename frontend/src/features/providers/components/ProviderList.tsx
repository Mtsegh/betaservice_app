import type { PublicProvider } from "../types/provider.types";
import ProviderCard from "./ProviderCard";

type ProviderListProps = {
    providers: PublicProvider[];
};

/** One hairline list, so results compare as rows instead of competing cards. */
export default function ProviderList({ providers }: ProviderListProps) {
    if (providers.length === 0) {
        return null;
    }

    return (
        <div className="divide-y divide-base-300 border-b border-base-300">
            {providers.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
            ))}
        </div>
    );
}
