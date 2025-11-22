# Marketplace Compatibility Reference

## Supported Marketplaces

### OpenSea

**Format**: Standard ERC-721 + properties

**Key Features**:
- `properties` object
- Standard attributes
- External URL support
- Animation URL support

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "external_url": "...",
  "properties": {
    "token_id": "...",
    "created_at": "..."
  },
  "attributes": [...]
}
```

### Rarible

**Format**: ERC-721 + royalties

**Key Features**:
- `royalties` array (EIP-2981)
- Standard attributes
- External URL

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "royalties": [
    {
      "account": "0x...",
      "value": 500
    }
  ],
  "attributes": [...]
}
```

### Foundation

**Format**: ERC-721 + edition

**Key Features**:
- `foundation` object
- Edition tracking
- Version support

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "foundation": {
    "version": "1.0",
    "edition": 1,
    "edition_total": 1
  },
  "attributes": [...]
}
```

### SuperRare

**Format**: ERC-721 + creator

**Key Features**:
- `superrare` object
- Creator attribution
- Edition information

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "superrare": {
    "edition": 1,
    "edition_total": 1,
    "creator": "0x..."
  },
  "attributes": [...]
}
```

### KnownOrigin

**Format**: ERC-721 + artist

**Key Features**:
- `knownOrigin` object
- Artist attribution
- Edition tracking

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "knownOrigin": {
    "edition": 1,
    "edition_total": 1,
    "artist": "0x..."
  },
  "attributes": [...]
}
```

### Zora

**Format**: ERC-721 + version

**Key Features**:
- `zora` object
- Version support
- MIME type

**Example**:
```json
{
  "name": "...",
  "description": "...",
  "image": "...",
  "zora": {
    "version": "1.0",
    "mimeType": "image/png"
  },
  "attributes": [...]
}
```

## Format Conversion

Our system automatically converts metadata to marketplace-specific formats:

```typescript
const metadata = await getTokenMetadata(tokenId, 'opensea');
const raribleMetadata = await convertMetadataFormat(tokenId, 'rarible');
```

## Best Practices

1. **Use Standard Format**: Start with ERC-721 standard
2. **Add Extensions**: Add marketplace-specific fields
3. **Validate**: Ensure all required fields present
4. **Test**: Test with each marketplace
5. **Document**: Document format differences

## References

- [OpenSea Metadata Standards](https://docs.opensea.io/docs/metadata-standards)
- [Rarible Documentation](https://docs.rarible.org/)
- [Foundation Documentation](https://docs.foundation.app/)

