import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isLocalAuthMode } from "@/lib/config/env";
import { localAuth } from "@/lib/auth/local-auth";
import type {
  EmployeeJoinRequest,
  EmployeeJoinRequestList,
} from "@/types/employee-join";

/**
 * Employee join-request service (owner-approval gate, user rule
 * 2026-12-13). Contract: src/types/employee-join.ts. In the
 * temporary local check mode requests live in this browser and the
 * owner approves from the same browser; in api mode the backend
 * scopes everything to the logged-in owner's business UUID.
 */
export const employeeJoinService = {
  list: () =>
    isLocalAuthMode
      ? localAuth.listEmployeeJoinRequests()
      : api.get<EmployeeJoinRequestList>(endpoints.employees.joinRequests),
  approve: (joinRequestId: string) =>
    isLocalAuthMode
      ? localAuth.decideEmployeeJoinRequest(joinRequestId, "approved")
      : api.post<EmployeeJoinRequest>(
          endpoints.employees.approveJoinRequest(joinRequestId),
        ),
  reject: (joinRequestId: string) =>
    isLocalAuthMode
      ? localAuth.decideEmployeeJoinRequest(joinRequestId, "rejected")
      : api.post<EmployeeJoinRequest>(
          endpoints.employees.rejectJoinRequest(joinRequestId),
        ),
};
