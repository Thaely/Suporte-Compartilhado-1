import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateAtendimento as useGeneratedCreate,
  useDeleteAtendimento as useGeneratedDelete,
  getListAtendimentosQueryKey,
  getGetDashboardStatsQueryKey,
  getGetDailyStatsQueryKey
} from "@workspace/api-client-react";

export function useAtendimentoMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: [getListAtendimentosQueryKey()[0]] });
    queryClient.invalidateQueries({ queryKey: [getGetDashboardStatsQueryKey()[0]] });
    queryClient.invalidateQueries({ queryKey: [getGetDailyStatsQueryKey()[0]] });
  };

  const createMutation = useGeneratedCreate({
    mutation: {
      onSuccess: () => invalidateAll(),
    }
  });

  const deleteMutation = useGeneratedDelete({
    mutation: {
      onSuccess: () => invalidateAll(),
    }
  });

  return {
    createAtendimento: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteAtendimento: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
