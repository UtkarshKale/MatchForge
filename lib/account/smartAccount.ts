import { keccak256, encodePacked, getAddress } from 'viem';
import { DEFAULT_CONTRACT_ADDRESSES } from '../blockchain/contracts';

export interface UserOperation {
  sender: `0x${string}`;
  nonce: bigint;
  initCode: `0x${string}`;
  callData: `0x${string}`;
  callGasLimit: bigint;
  verificationGasLimit: bigint;
  preVerificationGas: bigint;
  maxFeePerGas: bigint;
  maxPriorityFeePerGas: bigint;
  paymasterAndData: `0x${string}`;
  signature: `0x${string}`;
}

/**
 * Predict counterfactual Smart Account address for an EOA owner
 */
export function getSmartAccountAddress(ownerAddress: `0x${string}`, salt: number = 1): `0x${string}` {
  // Deterministic mock address calculation matching factory pattern
  const hash = keccak256(
    encodePacked(
      ['string', 'address', 'uint256'],
      ['MATCHFORGE_ACCOUNT', ownerAddress, BigInt(salt)]
    )
  );
  return getAddress(`0x${hash.slice(26)}`);
}

/**
 * Construct ERC-4337 UserOperation for an action
 */
export function buildUserOperation(
  sender: `0x${string}`,
  callData: `0x${string}`,
  nonce: bigint = 0n,
  isSponsored: boolean = true
): UserOperation {
  const paymasterAndData = isSponsored
    ? (`${DEFAULT_CONTRACT_ADDRESSES.paymaster}0000000000000000000000000000000000000000` as `0x${string}`)
    : ('0x' as `0x${string}`);

  return {
    sender,
    nonce,
    initCode: '0x',
    callData,
    callGasLimit: 150000n,
    verificationGasLimit: 100000n,
    preVerificationGas: 40000n,
    maxFeePerGas: 1000000000n,
    maxPriorityFeePerGas: 1000000000n,
    paymasterAndData,
    signature: '0x',
  };
}

/**
 * Calculate hash of a UserOperation per ERC-4337 specification
 */
export function getUserOpHash(userOp: UserOperation, entryPoint: `0x${string}`, chainId: number = 31337): `0x${string}` {
  const packedUserOp = keccak256(
    encodePacked(
      ['address', 'uint256', 'bytes32', 'bytes32', 'uint256', 'uint256', 'uint256', 'uint256', 'uint256', 'bytes32'],
      [
        userOp.sender,
        userOp.nonce,
        keccak256(userOp.initCode),
        keccak256(userOp.callData),
        userOp.callGasLimit,
        userOp.verificationGasLimit,
        userOp.preVerificationGas,
        userOp.maxFeePerGas,
        userOp.maxPriorityFeePerGas,
        keccak256(userOp.paymasterAndData),
      ]
    )
  );

  return keccak256(
    encodePacked(
      ['bytes32', 'address', 'uint256'],
      [packedUserOp, entryPoint, BigInt(chainId)]
    )
  );
}
