const User = require('../../models/User')

describe('User Model', () => {
  describe('User Creation', () => {
    it('should create a user with valid data', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        password: 'password123',
      }
      
      const user = await User.create(userData)
      
      expect(user.name).toBe(userData.name)
      expect(user.email).toBe(userData.email)
      expect(user.phone).toBe(userData.phone)
      expect(user.role).toBe('user')
      expect(user.loyalty.tier).toBe('bronze')
      expect(user.loyalty.points).toBe(0)
    })
    
    it('should hash password before saving', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        password: 'password123',
      }
      
      const user = await User.create(userData)
      expect(user.password).not.toBe(userData.password)
    })
    
    it('should fail with invalid email', async () => {
      const userData = {
        name: 'John Doe',
        email: 'invalid-email',
        phone: '9876543210',
        password: 'password123',
      }
      
      await expect(User.create(userData)).rejects.toThrow()
    })
    
    it('should fail with invalid phone number', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123', // Invalid Indian phone number
        password: 'password123',
      }
      
      await expect(User.create(userData)).rejects.toThrow()
    })
  })
  
  describe('Password Methods', () => {
    let user
    
    beforeEach(async () => {
      user = await global.testUtils.createTestUser()
    })
    
    it('should match correct password', async () => {
      const isMatch = await user.matchPassword('password123')
      expect(isMatch).toBe(true)
    })
    
    it('should not match incorrect password', async () => {
      const isMatch = await user.matchPassword('wrongpassword')
      expect(isMatch).toBe(false)
    })
  })
  
  describe('Loyalty Program', () => {
    let user
    
    beforeEach(async () => {
      user = await global.testUtils.createTestUser()
    })
    
    it('should generate referral code', () => {
      const code = user.generateReferralCode()
      expect(code).toMatch(/^REF[A-F0-9]{8}$/)
      expect(user.loyalty.referralCode).toBe(code)
    })
    
    it('should add loyalty points', () => {
      const initialPoints = user.loyalty.points
      const pointsToAdd = 100
      
      const newPoints = user.addLoyaltyPoints(pointsToAdd)
      
      expect(newPoints).toBe(initialPoints + pointsToAdd)
      expect(user.loyalty.points).toBe(initialPoints + pointsToAdd)
    })
    
    it('should update tier based on rides and spending', () => {
      // Test silver tier
      user.loyalty.totalRides = 25
      user.loyalty.totalSpent = 2500
      
      const tier = user.updateLoyaltyTier()
      expect(tier).toBe('silver')
      
      // Test gold tier
      user.loyalty.totalRides = 55
      user.loyalty.totalSpent = 5500
      
      const goldTier = user.updateLoyaltyTier()
      expect(goldTier).toBe('gold')
      
      // Test platinum tier
      user.loyalty.totalRides = 105
      user.loyalty.totalSpent = 10500
      
      const platinumTier = user.updateLoyaltyTier()
      expect(platinumTier).toBe('platinum')
    })
    
    it('should redeem points', () => {
      user.loyalty.points = 500
      
      const remainingPoints = user.redeemPoints(200)
      expect(remainingPoints).toBe(300)
      expect(user.loyalty.points).toBe(300)
    })
    
    it('should throw error when redeeming insufficient points', () => {
      user.loyalty.points = 100
      
      expect(() => user.redeemPoints(200)).toThrow('Insufficient loyalty points')
    })
    
    it('should get loyalty benefits based on tier', () => {
      user.loyalty.tier = 'gold'
      
      const benefits = user.getLoyaltyBenefits()
      
      expect(benefits.pointsMultiplier).toBe(1.5)
      expect(benefits.discountPercentage).toBe(10)
      expect(benefits.prioritySupport).toBe(true)
      expect(benefits.freeRides).toBe(2)
    })
    
    it('should update ride statistics', () => {
      const fareAmount = 250
      const initialRides = user.loyalty.totalRides
      const initialSpent = user.loyalty.totalSpent
      
      const stats = user.updateRideStats(fareAmount)
      
      expect(stats.totalRides).toBe(initialRides + 1)
      expect(stats.totalSpent).toBe(initialSpent + fareAmount)
      expect(stats.pointsEarned).toBeGreaterThan(0)
    })
  })
  
  describe('Security Features', () => {
    let user
    
    beforeEach(async () => {
      user = await global.testUtils.createTestUser()
    })
    
    it('should check if account is locked', () => {
      expect(user.isLocked()).toBe(false)
      
      user.security.lockUntil = new Date(Date.now() + 60000) // 1 minute from now
      expect(user.isLocked()).toBe(true)
      
      user.security.lockUntil = new Date(Date.now() - 60000) // 1 minute ago
      expect(user.isLocked()).toBe(false)
    })
    
    it('should increment login attempts', async () => {
      const initialAttempts = user.security.loginAttempts
      
      await user.incLoginAttempts()
      
      const updatedUser = await User.findById(user._id)
      expect(updatedUser.security.loginAttempts).toBe(initialAttempts + 1)
    })
    
    it('should reset login attempts', async () => {
      user.security.loginAttempts = 3
      await user.save()
      
      await user.resetLoginAttempts()
      
      const updatedUser = await User.findById(user._id)
      expect(updatedUser.security.loginAttempts).toBeUndefined()
      expect(updatedUser.security.lastLogin).toBeDefined()
    })
  })
})
