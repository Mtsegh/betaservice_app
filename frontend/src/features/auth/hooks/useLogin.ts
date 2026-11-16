import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../api/login.api";
import { getCurrentUser } from "../api/account.api";
import { currentUserQueryKey } from "./useAccountActions";

export function useLogin() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: login,
		onSuccess: async () => {
			const user = await getCurrentUser();
			queryClient.setQueryData(currentUserQueryKey, user);
		},
	});
}