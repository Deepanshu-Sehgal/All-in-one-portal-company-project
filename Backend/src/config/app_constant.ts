const seckret_keys: any = {
      admin_seckret_key: "admin_9876512345",
      user_seckret_key: "user_12345",
      manager_seckret_key: "manager_98765",
}

const scope: any = {
      admin: "admin",
      user: "user",
      manager: "manager",
}

const default_limit = 10;
const salt_rounds = 10;


export {
      seckret_keys,
      scope,
      default_limit,
      salt_rounds
}
