# Troubleshooting Guide

## Common Issues and Solutions

### Wallet Connection Issues

#### Issue: "Wallet not detected"
**Symptoms**: Cannot connect MetaMask or other wallet

**Solutions**:
1. Ensure MetaMask extension is installed
2. Check if wallet is unlocked
3. Refresh the page
4. Try a different browser
5. Clear browser cache

**Prevention**: Provide clear wallet installation instructions

---

#### Issue: "Wrong network"
**Symptoms**: Transaction fails or wrong network selected

**Solutions**:
1. Check current network in wallet
2. Switch to correct network (Polygon/Ethereum)
3. Add network if not available
4. Verify network configuration

**Prevention**: Auto-detect and prompt network switch

---

### Minting Issues

#### Issue: "Transaction failed"
**Symptoms**: Minting transaction fails on blockchain

**Possible Causes**:
- Insufficient funds for gas
- Gas price too low
- Contract error
- Network congestion

**Solutions**:
1. Check wallet balance
2. Increase gas price
3. Retry transaction
4. Check contract status
5. Wait for network to clear

**Prevention**: 
- Estimate gas before submission
- Show clear error messages
- Provide retry mechanism

---

#### Issue: "Minting stuck in pending"
**Symptoms**: Transaction submitted but not confirmed

**Solutions**:
1. Check transaction on block explorer
2. Wait for confirmation (can take 1-5 minutes)
3. Check network status
4. Retry if needed

**Prevention**: 
- Show transaction status
- Poll for confirmation
- Provide block explorer link

---

#### Issue: "Gas estimate failed"
**Symptoms**: Cannot estimate gas costs

**Solutions**:
1. Check RPC provider status
2. Verify contract address
3. Check network connection
4. Try different RPC endpoint

**Prevention**: 
- Use reliable RPC providers
- Have fallback providers
- Cache gas estimates

---

### IPFS Issues

#### Issue: "IPFS upload failed"
**Symptoms**: Cannot upload metadata/images to IPFS

**Possible Causes**:
- Invalid Pinata credentials
- Network issues
- File too large
- Service outage

**Solutions**:
1. Verify Pinata API keys
2. Check file size limits
3. Retry upload
4. Use fallback HTTP URLs
5. Check Pinata status

**Prevention**:
- Validate credentials
- Check file sizes
- Implement retry logic
- Have HTTP fallback

---

#### Issue: "IPFS content not accessible"
**Symptoms**: IPFS URLs return 404 or timeout

**Solutions**:
1. Verify content is pinned
2. Check IPFS gateway status
3. Try different gateway
4. Re-pin content if needed

**Prevention**:
- Use multiple pinning services
- Monitor pinning status
- Use reliable gateways

---

### Metadata Issues

#### Issue: "Invalid metadata format"
**Symptoms**: Metadata doesn't validate against ERC-721

**Solutions**:
1. Check metadata structure
2. Verify required fields
3. Validate data types
4. Fix validation errors

**Prevention**:
- Validate before serving
- Use schema validation
- Test metadata generation

---

#### Issue: "Metadata not found"
**Symptoms**: 404 when requesting metadata

**Solutions**:
1. Verify token/avatar exists
2. Check database records
3. Verify API endpoint
4. Check authentication

**Prevention**:
- Validate inputs
- Check existence before serving
- Provide clear error messages

---

### Performance Issues

#### Issue: "Slow metadata generation"
**Symptoms**: Metadata endpoints are slow

**Solutions**:
1. Check cache hit rate
2. Optimize database queries
3. Add missing indexes
4. Scale infrastructure

**Prevention**:
- Implement caching
- Optimize queries
- Monitor performance
- Scale proactively

---

#### Issue: "High cache miss rate"
**Symptoms**: Low cache hit rate, slow responses

**Solutions**:
1. Check cache configuration
2. Verify TTL settings
3. Check Redis connection
4. Review cache keys

**Prevention**:
- Proper cache strategy
- Appropriate TTLs
- Monitor cache metrics

---

### Database Issues

#### Issue: "Query timeout"
**Symptoms**: Database queries timeout

**Solutions**:
1. Check query performance
2. Add missing indexes
3. Optimize query
4. Scale database

**Prevention**:
- Use indexes
- Optimize queries
- Monitor performance
- Set query timeouts

---

#### Issue: "Connection pool exhausted"
**Symptoms**: Cannot get database connection

**Solutions**:
1. Increase pool size
2. Check for connection leaks
3. Optimize connection usage
4. Scale database

**Prevention**:
- Proper pool sizing
- Connection management
- Monitor connections
- Scale proactively

---

## Error Code Reference

### Authentication Errors

**UNAUTHORIZED** (401)
- Missing or invalid token
- Token expired
- Solution: Re-authenticate

**FORBIDDEN** (403)
- Insufficient permissions
- Not owner of resource
- Solution: Check permissions

### Client Errors

**BAD_REQUEST** (400)
- Invalid request parameters
- Missing required fields
- Solution: Check request format

**NOT_FOUND** (404)
- Resource doesn't exist
- Invalid ID
- Solution: Verify resource exists

**RATE_LIMIT_EXCEEDED** (429)
- Too many requests
- Solution: Wait and retry

### Server Errors

**INTERNAL_ERROR** (500)
- Server-side error
- Solution: Check logs, contact support

**MINTING_FAILED**
- Blockchain transaction failed
- Solution: Check transaction details

**INSUFFICIENT_FUNDS**
- Not enough for gas
- Solution: Add funds to wallet

## Debugging Tips

### 1. Check Logs

```bash
# Backend logs
tail -f logs/app.log

# Check for errors
grep ERROR logs/app.log
```

### 2. Verify Configuration

```bash
# Check environment variables
env | grep -E "(IPFS|REDIS|BLOCKCHAIN)"

# Verify database connection
psql $DATABASE_URL -c "SELECT 1"
```

### 3. Test Endpoints

```bash
# Test metadata endpoint
curl https://api.yourplatform.com/api/v1/drops/metadata/{tokenId}

# Test with authentication
curl -H "Authorization: Bearer $TOKEN" \
  https://api.yourplatform.com/api/v1/drops/collection
```

### 4. Check Blockchain

```bash
# Check transaction on Etherscan
# https://etherscan.io/tx/{txHash}

# Check contract on Etherscan
# https://etherscan.io/address/{contractAddress}
```

## Getting Help

### 1. Check Documentation
- [API Reference](./api-reference.md)
- [Architecture Overview](../architecture/overview.md)
- [Best Practices](../reference/best-practices.md)

### 2. Review Logs
- Application logs
- Error tracking (Sentry, etc.)
- Database logs
- Blockchain transaction logs

### 3. Contact Support
- Include error message
- Include request details
- Include logs (if safe)
- Describe steps to reproduce

## Prevention Checklist

- [ ] Validate all inputs
- [ ] Handle all errors
- [ ] Monitor key metrics
- [ ] Set up alerts
- [ ] Test error scenarios
- [ ] Document known issues
- [ ] Provide clear error messages
- [ ] Implement retry logic
- [ ] Have fallback mechanisms
- [ ] Regular health checks

## Monitoring

### Key Metrics to Monitor

1. **Error Rates**
   - API error rate
   - Minting failure rate
   - IPFS upload failure rate

2. **Performance**
   - Response times
   - Cache hit rates
   - Database query times

3. **Usage**
   - Request volume
   - Minting volume
   - Active users

### Alerts

Set up alerts for:
- High error rates (>5%)
- Slow response times (>1s)
- Low cache hit rate (<70%)
- High minting failure rate (>10%)

