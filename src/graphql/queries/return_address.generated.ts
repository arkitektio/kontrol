import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { ReturnAddressFragmentDoc } from '../fragments/return_address.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type ReturnAddressesQueryVariables = Types.Exact<{
  id: Types.Scalars['ID']['input'];
}>;

export type ReturnAddressesQuery = { __typename?: 'Query', organization: { __typename?: 'ManagementOrganization', id: string, lockedDown: boolean, amIOwner: boolean, amIAdmin: boolean, returnAddresses: Array<{ __typename?: 'ManagementReturnAddress', id: string, kind: Types.ReturnAddressKind, value: string, appIdentifier: string, status: Types.ReturnAddressState, note: string, createdAt: any, decidedAt?: any | null, requestedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null, decidedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null }> } };

export const ReturnAddressesDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReturnAddresses"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"organization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"lockedDown"}},{"kind":"Field","name":{"kind":"Name","value":"amIOwner"}},{"kind":"Field","name":{"kind":"Name","value":"amIAdmin"}},{"kind":"Field","name":{"kind":"Name","value":"returnAddresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ReturnAddress"}}]}}]}}]}},...ReturnAddressFragmentDoc.definitions]} as unknown as DocumentNode;

/**
 * __useReturnAddressesQuery__
 *
 * To run a query within a React component, call `useReturnAddressesQuery` and pass it any options that fit your needs.
 * When your component renders, `useReturnAddressesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useReturnAddressesQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useReturnAddressesQuery(baseOptions: Apollo.QueryHookOptions<ReturnAddressesQuery, ReturnAddressesQueryVariables> & ({ variables: ReturnAddressesQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<ReturnAddressesQuery, ReturnAddressesQueryVariables>(ReturnAddressesDocument, options);
      }
export function useReturnAddressesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<ReturnAddressesQuery, ReturnAddressesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<ReturnAddressesQuery, ReturnAddressesQueryVariables>(ReturnAddressesDocument, options);
        }
// @ts-ignore
export function useReturnAddressesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<ReturnAddressesQuery, ReturnAddressesQueryVariables>): Apollo.UseSuspenseQueryResult<ReturnAddressesQuery, ReturnAddressesQueryVariables>;
export function useReturnAddressesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ReturnAddressesQuery, ReturnAddressesQueryVariables>): Apollo.UseSuspenseQueryResult<ReturnAddressesQuery | undefined, ReturnAddressesQueryVariables>;
export function useReturnAddressesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ReturnAddressesQuery, ReturnAddressesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<ReturnAddressesQuery, ReturnAddressesQueryVariables>(ReturnAddressesDocument, options);
        }
export type ReturnAddressesQueryHookResult = ReturnType<typeof useReturnAddressesQuery>;
export type ReturnAddressesLazyQueryHookResult = ReturnType<typeof useReturnAddressesLazyQuery>;
export type ReturnAddressesSuspenseQueryHookResult = ReturnType<typeof useReturnAddressesSuspenseQuery>;
export type ReturnAddressesQueryResult = Apollo.QueryResult<ReturnAddressesQuery, ReturnAddressesQueryVariables>;