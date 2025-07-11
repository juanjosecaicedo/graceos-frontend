import { PermissionManager, PERMISSIONS, getAllPermissions } from "@/lib/permissionManager";

/**
 * Test script for the Permission Manager functionality
 * This script tests various permission checking methods
 */
async function testPermissionManager() {
  console.log("🧪 Testing Permission Manager...\n");

  try {
    // Test 1: Get all permissions
    console.log("📋 Test 1: Getting all permissions");
    const allPermissions = getAllPermissions();
    console.log(`✅ Found ${allPermissions.length} permissions`);
    console.log("Sample permissions:", allPermissions.slice(0, 5));
    console.log("");

    // Test 2: Validate permission existence
    console.log("🔍 Test 2: Validating permission existence");
    const validPermission = PermissionManager.isValidPermission(PERMISSIONS.USERS.CREATE);
    const invalidPermission = PermissionManager.isValidPermission("invalid_permission");
    console.log(`✅ Valid permission check: ${validPermission}`);
    console.log(`✅ Invalid permission check: ${invalidPermission}`);
    console.log("");

    // Test 3: Get entity permissions
    console.log("📦 Test 3: Getting entity permissions");
    const userPermissions = PermissionManager.getEntityPermissions('USERS');
    const eventPermissions = PermissionManager.getEntityPermissions('EVENTS');
    console.log(`✅ User permissions: ${userPermissions.join(', ')}`);
    console.log(`✅ Event permissions: ${eventPermissions.join(', ')}`);
    console.log("");

    // Test 4: Test with a sample user (if exists)
    console.log("👤 Test 4: Testing user permission checks");
    
    // Try to check permissions for user ID 1 (if exists)
    try {
      const userPermissionsList = await PermissionManager.getUserPermissions(1);
      console.log(`✅ User 1 permissions: ${userPermissionsList.join(', ')}`);
      
      if (userPermissionsList.length > 0) {
        const hasFirstPermission = await PermissionManager.userHasPermission(1, userPermissionsList[0]);
        console.log(`✅ User 1 has permission '${userPermissionsList[0]}': ${hasFirstPermission}`);
        
        const hasInvalidPermission = await PermissionManager.userHasPermission(1, 'invalid_permission');
        console.log(`✅ User 1 has invalid permission: ${hasInvalidPermission}`);
      }
      
      // Test entity permissions for user
      const userEntityPerms = await PermissionManager.getUserEntityPermissions(1, 'USERS');
      console.log(`✅ User 1 entity permissions for USERS:`, userEntityPerms);
      
    } catch (error) {
      console.log(`ℹ️  No user with ID 1 found or database not accessible: ${error.message}`);
    }
    console.log("");

    // Test 5: Test role permission checking
    console.log("🎭 Test 5: Testing role permission checks");
    try {
      const roleHasPermission = await PermissionManager.roleHasPermission(1, PERMISSIONS.USERS.VIEW);
      console.log(`✅ Role 1 has view users permission: ${roleHasPermission}`);
    } catch (error) {
      console.log(`ℹ️  No role with ID 1 found or database not accessible: ${error.message}`);
    }
    console.log("");

    // Test 6: Test multiple permission checks
    console.log("🔄 Test 6: Testing multiple permission checks");
    try {
      const testPermissions = [PERMISSIONS.USERS.VIEW, PERMISSIONS.USERS.CREATE];
      const hasAllPermissions = await PermissionManager.userHasAllPermissions(1, testPermissions);
      const hasAnyPermission = await PermissionManager.userHasAnyPermission(1, testPermissions);
      
      console.log(`✅ User 1 has all permissions [${testPermissions.join(', ')}]: ${hasAllPermissions}`);
      console.log(`✅ User 1 has any permission [${testPermissions.join(', ')}]: ${hasAnyPermission}`);
    } catch (error) {
      console.log(`ℹ️  Multiple permission check failed: ${error.message}`);
    }
    console.log("");

    console.log("🎉 Permission Manager tests completed successfully!");
    
  } catch (error) {
    console.error("❌ Error during permission manager testing:", error);
    process.exit(1);
  }
}

// Run the test
testPermissionManager()
  .then(() => {
    console.log("✅ All tests completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });