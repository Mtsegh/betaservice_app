import { type SelectOption } from "@/components/component.types";
import type { ServiceSummary } from "@/features/services/types/service.types";

export function convertServiceToSelectOptionType(services: ServiceSummary[]): SelectOption[] {
    const convertedServices = services.map((service) => {
        return { 'label': service.service_name, 'value': service.id }
    })
    return convertedServices
}
