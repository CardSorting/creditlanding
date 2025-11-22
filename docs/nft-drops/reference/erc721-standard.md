# ERC-721 Standard Reference

## Overview

ERC-721 is the standard interface for non-fungible tokens (NFTs) on Ethereum.

## Standard Interface

```solidity
interface ERC721 {
    function balanceOf(address owner) external view returns (uint256);
    function ownerOf(uint256 tokenId) external view returns (address);
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
    function transferFrom(address from, address to, uint256 tokenId) external;
    function approve(address to, uint256 tokenId) external;
    function getApproved(uint256 tokenId) external view returns (address);
    function setApprovalForAll(address operator, bool approved) external;
    function isApprovedForAll(address owner, address operator) external view returns (bool);
    function safeTransferFrom(address from, address to, uint256 tokenId, bytes data) external;
}
```

## Metadata Extension

```solidity
interface ERC721Metadata {
    function name() external view returns (string);
    function symbol() external view returns (string);
    function tokenURI(uint256 tokenId) external view returns (string);
}
```

## Metadata JSON Schema

```json
{
  "name": "Token Name",
  "description": "Token Description",
  "image": "https://...",
  "external_url": "https://...",
  "attributes": [
    {
      "trait_type": "Trait Name",
      "value": "Trait Value",
      "display_type": "string"
    }
  ]
}
```

## Required Fields

- `name`: Token name
- `description`: Token description
- `image`: Image URL

## Optional Fields

- `external_url`: External link
- `animation_url`: Animation/video URL
- `background_color`: Hex color
- `attributes`: Trait array

## Display Types

- `string`: Text value
- `number`: Numeric value
- `boost_number`: Boost number
- `boost_percentage`: Boost percentage
- `date`: Unix timestamp

## References

- [ERC-721 EIP](https://eips.ethereum.org/EIPS/eip-721)
- [OpenZeppelin Implementation](https://docs.openzeppelin.com/contracts/4.x/erc721)

