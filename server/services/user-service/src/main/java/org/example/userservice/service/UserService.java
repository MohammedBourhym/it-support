package org.example.userservice.service;

import lombok.RequiredArgsConstructor;
import org.example.userservice.dto.request.AdminCreateRequest;
import org.example.userservice.dto.request.AdminUpdateRequest;
import org.example.userservice.dto.request.AgentCreateRequest;
import org.example.userservice.dto.request.AgentUpdateRequest;
import org.example.userservice.dto.request.CustomerCreateRequest;
import org.example.userservice.dto.request.CustomerUpdateRequest;
import org.example.userservice.dto.response.AgentResponseDTO;
import org.example.userservice.dto.response.CustomerResponseDTO;
import org.example.userservice.enums.Role;
import org.example.userservice.exception.EmailAlreadyExistsException;
import org.example.userservice.exception.InvalidRoleException;
import org.example.userservice.exception.UserNotFoundException;
import org.example.userservice.mapper.AgentMapper;
import org.example.userservice.mapper.CustomerMapper;
import org.example.userservice.model.Admin;
import org.example.userservice.model.Agent;
import org.example.userservice.model.Company;
import org.example.userservice.model.Customer;
import org.example.userservice.model.User;
import org.example.userservice.producer.UserEventProducer;
import org.example.userservice.repository.CompanyRepository;
import org.example.userservice.repository.CustomerRepository;
import org.example.userservice.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserEventProducer userEventProducer;
    private final S3Service s3Service;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())))
                .build();
    }

    // Create methods with email uniqueness validation
    public Admin createAdmin(Admin admin) {
        validateEmailUniqueness(admin.getEmail());
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        admin.setRole(Role.ADMIN);
        return userRepository.save(admin);
    }

    public Agent createAgent(Agent agent) {
        validateEmailUniqueness(agent.getEmail());
        agent.setPassword(passwordEncoder.encode(agent.getPassword()));
        agent.setRole(Role.AGENT);
        return userRepository.save(agent);
    }

    public Customer createCustomer(Customer customer) {
        validateEmailUniqueness(customer.getEmail());
        customer.setPassword(passwordEncoder.encode(customer.getPassword()));
        customer.setRole(Role.CUSTOMER);
        return userRepository.save(customer);
    }

    // DTO methods with optional avatar upload
    public Admin createAdmin(AdminCreateRequest request, MultipartFile avatar) throws IOException {
        validateEmailUniqueness(request.getEmail());

        Admin admin = new Admin();
        admin.setFullName(request.getFullName());
        admin.setEmail(request.getEmail());
        admin.setPassword(passwordEncoder.encode(request.getPassword()));
        admin.setPhone(request.getPhone());
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        
        // Upload avatar if provided
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = s3Service.uploadFile(avatar, "avatars");
            admin.setAvatar(avatarUrl);
        } else if (request.getAvatar() != null) {
            admin.setAvatar(request.getAvatar());
        }

        Admin savedAdmin = userRepository.save(admin);

        // Send Kafka event
        userEventProducer.sendUserCreatedEvent(
                savedAdmin.getId().toString(),
                savedAdmin.getEmail(),
                savedAdmin.getFullName(),
                request.getPassword());

        return savedAdmin;
    }

    public Agent createAgent(AgentCreateRequest request, MultipartFile avatar) throws IOException {
        validateEmailUniqueness(request.getEmail());

        Agent agent = new Agent();
        agent.setFullName(request.getFullName());
        agent.setEmail(request.getEmail());
        agent.setPassword(passwordEncoder.encode(request.getPassword()));
        agent.setPhone(request.getPhone());
        agent.setRole(Role.AGENT);
        agent.setActive(true);
        
        // Upload avatar if provided
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = s3Service.uploadFile(avatar, "avatars");
            agent.setAvatar(avatarUrl);
        } else if (request.getAvatar() != null) {
            agent.setAvatar(request.getAvatar());
        }

        Agent savedAgent = userRepository.save(agent);

        // Send Kafka event
        userEventProducer.sendUserCreatedEvent(
                savedAgent.getId().toString(),
                savedAgent.getEmail(),
                savedAgent.getFullName(),
                request.getPassword());

        return savedAgent;
    }

    // Customer DTO methods with optional avatar upload
    public Customer createCustomer(CustomerCreateRequest request, MultipartFile avatar) throws IOException {
        validateEmailUniqueness(request.getEmail());

        Customer customer = new Customer();
        customer.setFullName(request.getFullName());
        customer.setEmail(request.getEmail());
        customer.setPassword(passwordEncoder.encode(request.getPassword()));
        customer.setPhone(request.getPhone());
        customer.setRole(Role.CUSTOMER);
        customer.setActive(true);
        
        // Upload avatar if provided
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = s3Service.uploadFile(avatar, "avatars");
            customer.setAvatar(avatarUrl);
        } else if (request.getAvatar() != null) {
            customer.setAvatar(request.getAvatar());
        }

        if (request.getCompanyId() != null) {
            Company company = companyRepository.findById(request.getCompanyId())
                    .orElseThrow(() -> new RuntimeException("Company not found with id: " + request.getCompanyId()));
            customer.setCompany(company);
        }

        Customer savedCustomer = userRepository.save(customer);

        // Send Kafka event
        userEventProducer.sendUserCreatedEvent(
                savedCustomer.getId().toString(),
                savedCustomer.getEmail(),
                savedCustomer.getFullName(),
                request.getPassword());

        return savedCustomer;
    }

    public Customer updateCustomer(UUID id, CustomerCreateRequest request) {
        return (Customer) updateUserWithRequest(id, Role.CUSTOMER, request);
    }

    public Admin updateAdmin(UUID id, AdminCreateRequest request) {
        return (Admin) updateUserWithRequest(id, Role.ADMIN, request);
    }

    public Agent updateAgent(UUID id, AgentCreateRequest request) {
        return (Agent) updateUserWithRequest(id, Role.AGENT, request);
    }

    // Generic update method
    private User updateUserWithRequest(UUID id, Role expectedRole, Object request) {
        User existingUser = findByIdOrThrow(id);

        if (existingUser.getRole() != expectedRole) {
            throw new InvalidRoleException("User is not a " + expectedRole.name().toLowerCase());
        }

        // Extract common fields based on request type
        String email = null;
        String password = null;
        String fullName = null;
        String phone = null;
        String avatar = null;
        UUID companyId = null;

        if (request instanceof CustomerCreateRequest customerRequest) {
            email = customerRequest.getEmail();
            password = customerRequest.getPassword();
            fullName = customerRequest.getFullName();
            phone = customerRequest.getPhone();
            avatar = customerRequest.getAvatar();
            companyId = customerRequest.getCompanyId();
        } else if (request instanceof AdminCreateRequest adminRequest) {
            email = adminRequest.getEmail();
            password = adminRequest.getPassword();
            fullName = adminRequest.getFullName();
            phone = adminRequest.getPhone();
            avatar = adminRequest.getAvatar();
        } else if (request instanceof AgentCreateRequest agentRequest) {
            email = agentRequest.getEmail();
            password = agentRequest.getPassword();
            fullName = agentRequest.getFullName();
            phone = agentRequest.getPhone();
            avatar = agentRequest.getAvatar();
        }

        // Validate email uniqueness if changed
        if (email != null && !existingUser.getEmail().equals(email)) {
            validateEmailUniqueness(email);
        }

        // Update fields
        existingUser.setFullName(fullName);
        existingUser.setEmail(email);
        existingUser.setPhone(phone);
        existingUser.setAvatar(avatar);

        boolean passwordChanged = false;
        if (password != null && !password.isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(password));
            passwordChanged = true;
        }

        // Handle company for customers
        if (existingUser instanceof Customer customer && companyId != null) {
            final UUID finalCompanyId = companyId;
            Company company = companyRepository.findById(finalCompanyId)
                    .orElseThrow(() -> new RuntimeException("Company not found with id: " + finalCompanyId));
            customer.setCompany(company);
        }

        User updatedUser = userRepository.save(existingUser);

        // Send password updated event if changed
        if (passwordChanged) {
            userEventProducer.sendPasswordUpdatedEvent(
                    updatedUser.getId().toString(),
                    updatedUser.getEmail(),
                    updatedUser.getFullName(),
                    password);
        }

        return updatedUser;
    }

    // Partial update methods (only update provided fields)
    public Customer updateCustomerPartial(UUID id, CustomerUpdateRequest request) {
        return (Customer) updateUserPartial(id, Role.CUSTOMER, request);
    }

    public Admin updateAdminPartial(UUID id, AdminUpdateRequest request) {
        return (Admin) updateUserPartial(id, Role.ADMIN, request);
    }

    public Agent updateAgentPartial(UUID id, AgentUpdateRequest request) {
        return (Agent) updateUserPartial(id, Role.AGENT, request);
    }

    // Generic partial update method
    private User updateUserPartial(UUID id, Role expectedRole, Object request) {
        User existingUser = findByIdOrThrow(id);

        if (existingUser.getRole() != expectedRole) {
            throw new InvalidRoleException("User is not a " + expectedRole.name().toLowerCase());
        }

        // Extract fields from request
        String email = getFieldValue(request, "getEmail");
        String password = getFieldValue(request, "getPassword");
        String fullName = getFieldValue(request, "getFullName");
        String phone = getFieldValue(request, "getPhone");
        String avatar = getFieldValue(request, "getAvatar");
        UUID companyId = null;

        if (request instanceof CustomerUpdateRequest customerRequest) {
            companyId = customerRequest.getCompanyId();
        }

        // Only update non-null fields
        if (fullName != null) existingUser.setFullName(fullName);
        if (phone != null) existingUser.setPhone(phone);
        if (avatar != null) existingUser.setAvatar(avatar);

        if (email != null && !existingUser.getEmail().equals(email)) {
            validateEmailUniqueness(email);
            existingUser.setEmail(email);
        }

        if (password != null && !password.isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(password));
        }

        // Handle company for customers
        if (existingUser instanceof Customer customer && companyId != null) {
            final UUID finalCompanyId = companyId;
            Company company = companyRepository.findById(finalCompanyId)
                    .orElseThrow(() -> new RuntimeException("Company not found with id: " + finalCompanyId));
            customer.setCompany(company);
        }

        return userRepository.save(existingUser);
    }

    // Helper method to extract field values using reflection
    private <T> T getFieldValue(Object obj, String methodName) {
        try {
            var method = obj.getClass().getMethod(methodName);
            return (T) method.invoke(obj);
        } catch (Exception e) {
            return null;
        }
    }

    public void deleteCustomer(UUID id) {
        User user = findByIdOrThrow(id);

        // Verify it's a customer
        if (user.getRole() != Role.CUSTOMER) {
            throw new InvalidRoleException("User is not a customer");
        }

        // Send Kafka event before deletion
        userEventProducer.sendUserDeletedEvent(
                user.getId().toString(),
                user.getEmail(),
                user.getFullName());

        userRepository.deleteById(id);
    }

    public void deleteAdmin(UUID id) {
        User user = findByIdOrThrow(id);

        // Verify it's an admin
        if (user.getRole() != Role.ADMIN) {
            throw new InvalidRoleException("User is not an admin");
        }

        // Send Kafka event before deletion
        userEventProducer.sendUserDeletedEvent(
                user.getId().toString(),
                user.getEmail(),
                user.getFullName());

        userRepository.deleteById(id);
    }

    public void deleteAgent(UUID id) {
        User user = findByIdOrThrow(id);

        // Verify it's an agent
        if (user.getRole() != Role.AGENT) {
            throw new InvalidRoleException("User is not an agent");
        }

        // Send Kafka event before deletion
        userEventProducer.sendUserDeletedEvent(
                user.getId().toString(),
                user.getEmail(),
                user.getFullName());

        userRepository.deleteById(id);
    }

    // Validation helper method
    private void validateEmailUniqueness(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(email);
        }
    }

    // Find methods
    public Optional<User> findById(UUID id) {
        return userRepository.findById(id);
    }

    public User findByIdOrThrow(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User findByEmailOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException(email));
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public List<User> findByRole(Role role) {
        return userRepository.findByRole(role);
    }

    // Helper method to convert string to Role enum with exception handling
    public List<User> findByRoleString(String roleString) {
        try {
            Role role = Role.valueOf(roleString.toUpperCase());
            return findByRole(role);
        } catch (IllegalArgumentException e) {
            throw new InvalidRoleException(roleString);
        }
    }

    public List<CustomerResponseDTO> getAllCustomers() {
        return customerRepository.findAllCustomersWithCompany().stream()
                .map(CustomerMapper::toDto)
                .toList();
    }

    public List<CustomerResponseDTO> getAllActiveCustomers() {
        return customerRepository.findAllActiveCustomersWithCompany().stream()
                .map(CustomerMapper::toDto)
                .toList();
    }

    public List<CustomerResponseDTO> getCustomersByCompany(UUID companyId) {
        return customerRepository.findByCompanyIdWithCompany(companyId).stream()
                .map(CustomerMapper::toDto)
                .toList();
    }

    public List<AgentResponseDTO> getAllAgents() {
        return userRepository.findByRole(Role.AGENT).stream()
                .map(user -> (Agent) user)
                .map(AgentMapper::toDto)
                .toList();
    }

    // Update methods with email uniqueness validation
    public User updateUser(UUID id, User userDetails) {
        User existingUser = findByIdOrThrow(id);

        // Check email uniqueness only if email is being changed
        if (!existingUser.getEmail().equals(userDetails.getEmail())) {
            validateEmailUniqueness(userDetails.getEmail());
        }

        existingUser.setFullName(userDetails.getFullName());
        existingUser.setEmail(userDetails.getEmail());
        existingUser.setPhone(userDetails.getPhone());
        existingUser.setAvatar(userDetails.getAvatar());

        return userRepository.save(existingUser);
    }

    // Delete methods
    public void deleteUser(UUID id) {
        if (!userRepository.existsById(id)) {
            throw new UserNotFoundException(id);
        }
        
        // Delete user avatar from S3 before deleting user
        User user = userRepository.findById(id).orElseThrow();
        if (user.getAvatar() != null && !user.getAvatar().isEmpty()) {
            s3Service.deleteFile(user.getAvatar());
        }
        
        userRepository.deleteById(id);
    }

    /**
     * Upload or update user avatar
     */
    public User uploadUserAvatar(UUID userId, MultipartFile avatarFile) throws IOException {
        User user = findByIdOrThrow(userId);

        // Validate file
        if (!s3Service.isValidImageFile(avatarFile)) {
            throw new IllegalArgumentException("Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed");
        }
        
        if (!s3Service.isValidFileSize(avatarFile)) {
            throw new IllegalArgumentException("File size exceeds 5MB limit");
        }

        // Upload new avatar and delete old one if exists
        String avatarUrl = s3Service.replaceFile(user.getAvatar(), avatarFile, "avatars");
        user.setAvatar(avatarUrl);
        
        return userRepository.save(user);
    }

    /**
     * Delete user avatar
     */
    public User deleteUserAvatar(UUID userId) {
        User user = findByIdOrThrow(userId);

        if (user.getAvatar() != null && !user.getAvatar().isEmpty()) {
            s3Service.deleteFile(user.getAvatar());
            user.setAvatar(null);
            return userRepository.save(user);
        }
        
        return user;
    }

    // Activate/Deactivate user
    public User toggleUserStatus(UUID id) {
        User user = findByIdOrThrow(id);
        user.setActive(!user.isActive());
        return userRepository.save(user);
    }

    // Business logic methods
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public long countUsers() {
        return userRepository.count();
    }

    public long countActiveUsers() {
        return userRepository.countByActiveTrue();
    }
}
